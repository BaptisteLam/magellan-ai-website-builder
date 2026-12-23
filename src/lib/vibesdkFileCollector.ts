import { supabase } from '@/integrations/supabase/client';
import type { GenerationEvent } from '@/types/agent';

// ============= JSX Sanitizer =============

/**
 * Escapes raw `>` characters found in JSX text content (between tags).
 * This prevents esbuild errors like "The character '>' is not valid inside a JSX element"
 * when the AI generates code like <span>C:\></span>.
 */
function sanitizeJSXContent(content: string): string {
  return content.replace(/>([^<>{}]*>)/g, (_match, textPart: string) => {
    return '>' + textPart.replace(/>/g, '&gt;');
  });
}

export interface GeneratedFiles {
  [path: string]: string;
}

/**
 * What to send once the WebSocket opens.
 *
 * VibeSDK has no REST endpoint to continue an existing agent — the only way to
 * kick off generation or send a follow-up is over this socket:
 * `generate_all` starts a brand-new build, `user_suggestion` carries a
 * follow-up prompt to an already-generated agent. `null` means "just listen"
 * (used when reconnecting mid-run after a dropped socket — the agent is still
 * working from the previous message, resending would restart it).
 */
export type WsInitialAction =
  | { type: 'generate_all' }
  | { type: 'user_suggestion'; message: string }
  | null;

// ============= WebSocket File Collector =============

/**
 * Connect to VibeSDK WebSocket and collect generated files.
 * Protocol:
 * - Send `initialAction` on connect (generate_all for new builds, user_suggestion for follow-ups)
 * - Listen for file_generated / file_regenerated events
 * - On generation_complete, send { type: "preview" } to request deployment
 * - Resolve on deployment_completed (with previewURL) or generation_complete (if already has previewURL)
 */
export function collectFilesViaWebSocket(
  wsUrl: string,
  ticket: string,
  initialAction: WsInitialAction,
  onFileGenerated?: (filePath: string) => void,
  onPhaseUpdate?: (message: string) => void,
  onAbort?: AbortSignal,
  onGenerationEvent?: (event: GenerationEvent) => void,
  onFilesSnapshot?: (files: GeneratedFiles) => void,
): Promise<{
  files: GeneratedFiles;
  previewUrl?: string;
  projectName?: string;
  /** Socket closed before generation_complete — the run was cut short. */
  closedEarly?: boolean;
}> {
  return new Promise((resolve, reject) => {
    const files: GeneratedFiles = {};
    let previewUrl: string | undefined;
    let projectName: string | undefined;
    let resolved = false;
    // An agent that already holds files can deploy that earlier state while a
    // fresh run is still producing the real ones, so a deployment finishing is
    // not proof the generation did. Track the run explicitly instead.
    let generationInFlight = false;
    let expectedFileCount: number | undefined;

    const fullUrl = `${wsUrl}?ticket=${ticket}`;
    console.log(`[vibesdkFileCollector] Connecting to WebSocket: ${wsUrl.substring(0, 60)}...`);

    const ws = new WebSocket(fullUrl);

    // 3-minute timeout for generation
    const timeout = setTimeout(() => {
      if (!resolved) {
        resolved = true;
        console.warn(`[vibesdkFileCollector] WebSocket timeout, returning ${Object.keys(files).length} files`);
        try { ws.close(); } catch { /* ignore */ }
        resolve({ files, previewUrl, projectName, closedEarly: true });
      }
    }, 180_000);

    // Handle abort signal
    if (onAbort) {
      onAbort.addEventListener('abort', () => {
        if (!resolved) {
          resolved = true;
          clearTimeout(timeout);
          try { ws.close(); } catch { /* ignore */ }
          reject(new DOMException('Aborted', 'AbortError'));
        }
      });
    }

    ws.onopen = () => {
      console.log('[vibesdkFileCollector] WebSocket connected');
      if (initialAction) {
        ws.send(JSON.stringify(initialAction));
        console.log(`[vibesdkFileCollector] Sent ${initialAction.type}`);
      }
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(typeof event.data === 'string' ? event.data : '');

        switch (msg.type) {
          case 'agent_connected': {
            const state = msg.state || msg;
            if (state.generatedFilesMap && typeof state.generatedFilesMap === 'object') {
              for (const [path, fileObj] of Object.entries(state.generatedFilesMap)) {
                const content = typeof fileObj === 'string'
                  ? fileObj
                  : (fileObj as any)?.fileContents || '';
                if (content) {
                  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
                  const isJSX = /\.(tsx|jsx)$/i.test(normalizedPath);
                  files[normalizedPath] = isJSX ? sanitizeJSXContent(content) : content;
                }
              }
              console.log(`[vibesdkFileCollector] agent_connected: ${Object.keys(state.generatedFilesMap).length} existing files`);
            }
            if (state.previewUrl) previewUrl = state.previewUrl;
            break;
          }

          case 'generation_started':
            generationInFlight = true;
            expectedFileCount = typeof msg.totalFiles === 'number' ? msg.totalFiles : undefined;
            console.log(`[vibesdkFileCollector] Generation started: ${msg.totalFiles || '?'} files`);
            onPhaseUpdate?.(`Génération de ${msg.totalFiles || 'plusieurs'} fichiers...`);
            onGenerationEvent?.({
              type: 'plan',
              message: `Génération de ${msg.totalFiles || 'plusieurs'} fichiers...`,
              status: 'in-progress',
            });
            break;

          case 'file_generating':
            console.log(`[vibesdkFileCollector] Generating: ${msg.filePath}`);
            onFileGenerated?.(msg.filePath);
            onGenerationEvent?.({
              type: 'write',
              file: msg.filePath,
              message: `Génération: ${msg.filePath}`,
              status: 'in-progress',
            });
            break;

          case 'file_generated':
          case 'file_regenerated': {
            const file = msg.file;
            if (file?.filePath && file?.fileContents) {
              const normalizedPath = file.filePath.startsWith('/') ? file.filePath : `/${file.filePath}`;
              const isJSX = /\.(tsx|jsx)$/i.test(normalizedPath);
              files[normalizedPath] = isJSX ? sanitizeJSXContent(file.fileContents) : file.fileContents;
              console.log(`[vibesdkFileCollector] File ready: ${normalizedPath} (${file.fileContents.length} chars)`);
              onFileGenerated?.(normalizedPath);
              // Persist as we go: if the socket drops mid-run the user keeps
              // everything generated so far instead of losing the whole session.
              onFilesSnapshot?.({ ...files });
              onGenerationEvent?.({
                type: 'create',
                file: normalizedPath,
                message: `Fichier créé: ${normalizedPath}`,
                status: 'completed',
              });
            }
            break;
          }

          case 'project_name_updated':
            if (msg.projectName) projectName = msg.projectName;
            break;

          case 'generation_complete': {
            generationInFlight = false;
            console.log(`[vibesdkFileCollector] Generation complete! ${Object.keys(files).length} files`);
            if (msg.previewURL) previewUrl = msg.previewURL;

            if (previewUrl) {
              // Already have a previewUrl from generation_complete, resolve immediately
              if (!resolved) {
                resolved = true;
                clearTimeout(timeout);
                try { ws.close(); } catch { /* ignore */ }
                resolve({ files, previewUrl, projectName });
              }
            } else {
              // Request preview deployment from VibeSDK to get a previewUrl
              try {
                ws.send(JSON.stringify({ type: 'preview' }));
                console.log('[vibesdkFileCollector] Sent preview request, waiting for deployment_completed...');
                // Set a 30-second sub-timeout for the preview deployment
                setTimeout(() => {
                  if (!resolved) {
                    resolved = true;
                    clearTimeout(timeout);
                    console.warn('[vibesdkFileCollector] Preview deployment timeout, resolving without previewUrl');
                    try { ws.close(); } catch { /* ignore */ }
                    resolve({ files, previewUrl, projectName });
                  }
                }, 30_000);
              } catch {
                // If sending fails, resolve with files we have
                if (!resolved) {
                  resolved = true;
                  clearTimeout(timeout);
                  try { ws.close(); } catch { /* ignore */ }
                  resolve({ files, previewUrl, projectName });
                }
              }
            }
            break;
          }

          case 'deployment_completed':
            if (msg.previewURL) previewUrl = msg.previewURL;
            console.log('[vibesdkFileCollector] Deployment completed! previewUrl:', previewUrl);

            // Deploying the agent's previous state does not mean the current
            // run is over. Resolving here used to close the socket mid-run and
            // save a partial project — a 19-file site was stored with the 4
            // files that happened to exist when the deploy landed, which then
            // failed to route because most of it was missing. Keep the URL and
            // go on listening; generation_complete is what ends the run.
            if (generationInFlight) {
              console.log(
                `[vibesdkFileCollector] Generation still running (${Object.keys(files).length}`
                + `${expectedFileCount ? `/${expectedFileCount}` : ''} files) — staying connected`,
              );
              break;
            }

            if (!resolved) {
              resolved = true;
              clearTimeout(timeout);
              try { ws.close(); } catch { /* ignore */ }
              resolve({ files, previewUrl, projectName });
            }
            break;

          case 'error':
          case 'rate_limit_error':
            console.error(`[vibesdkFileCollector] WebSocket error: ${msg.error || JSON.stringify(msg)}`);
            break;

          case 'phase_generating':
            onPhaseUpdate?.(`Phase: ${msg.phase?.name || msg.message || 'Planning...'}`);
            onGenerationEvent?.({
              type: 'plan',
              message: msg.phase?.name || msg.message || 'Planning...',
              status: 'in-progress',
            });
            break;
          case 'phase_implementing':
            onPhaseUpdate?.(`Implémentation: ${msg.phase?.name || msg.message || '...'}`);
            onGenerationEvent?.({
              type: 'write',
              message: msg.phase?.name || msg.message || 'Implementing...',
              status: 'in-progress',
            });
            break;
          case 'phase_validated':
            onPhaseUpdate?.(`Validé: ${msg.phase?.name || msg.message || '...'}`);
            onGenerationEvent?.({
              type: 'edit',
              message: msg.phase?.name || msg.message || 'Validated',
              status: 'completed',
            });
            break;

          default:
            break;
        }
      } catch (e) {
        console.warn('[vibesdkFileCollector] Failed to parse WS message:', e);
      }
    };

    ws.onerror = (err) => {
      console.error('[vibesdkFileCollector] WebSocket error:', err);
      if (!resolved) {
        resolved = true;
        clearTimeout(timeout);
        resolve({ files, previewUrl, projectName, closedEarly: true });
      }
    };

    ws.onclose = () => {
      console.log(`[vibesdkFileCollector] WebSocket closed, ${Object.keys(files).length} files`);
      if (!resolved) {
        resolved = true;
        clearTimeout(timeout);
        // The socket went away before generation_complete: the caller needs to
        // know this was a drop, not a finished run, so it can retry.
        resolve({ files, previewUrl, projectName, closedEarly: true });
      }
    };
  });
}

/**
 * Close out the generation row the edge function opened as 'pending'.
 *
 * The row is created server-side but the run finishes in the browser, so
 * without this every generation stayed 'pending' regardless of outcome and the
 * version history could not tell a successful build from a lost one.
 */
export async function finalizeGeneration(
  sessionId: string | undefined,
  status: 'completed' | 'failed',
): Promise<void> {
  if (!sessionId) return;
  try {
    await supabase
      .from('generations')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('session_id', sessionId)
      .eq('status', 'pending');
  } catch (e) {
    console.warn('[vibesdkFileCollector] Could not finalize generation status:', e);
  }
}

/**
 * Run collectFilesViaWebSocket with retries.
 *
 * The VibeSDK ticket is single-use and expires in ~15s, so a dropped socket can
 * never be resumed with the same one — each attempt mints a fresh ticket via the
 * edge function. Without this a single network hiccup silently produced a
 * session with zero files. Only the first attempt sends `initialAction`: on a
 * retry the agent already has the message queued, resending would restart or
 * duplicate it.
 */
export async function collectFilesWithRetry(
  initial: { wsUrl: string; ticket: string; agentId: string; initialAction: WsInitialAction },
  supabaseUrl: string,
  accessToken: string,
  handlers: {
    onFileGenerated?: (filePath: string) => void;
    onPhaseUpdate?: (message: string) => void;
    signal?: AbortSignal;
    onGenerationEvent?: (event: GenerationEvent) => void;
    onRetry?: (attempt: number, max: number) => void;
    onFilesSnapshot?: (files: GeneratedFiles) => void;
  },
  maxAttempts = 3,
): Promise<{ files: GeneratedFiles; previewUrl?: string; projectName?: string }> {
  let ticket = initial.ticket;
  let wsUrl = initial.wsUrl;
  let last: Awaited<ReturnType<typeof collectFilesViaWebSocket>> | undefined;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    if (handlers.signal?.aborted) throw new DOMException('Aborted', 'AbortError');

    last = await collectFilesViaWebSocket(
      wsUrl,
      ticket,
      attempt === 1 ? initial.initialAction : null,
      handlers.onFileGenerated,
      handlers.onPhaseUpdate,
      handlers.signal,
      handlers.onGenerationEvent,
      handlers.onFilesSnapshot,
    );

    const gotFiles = Object.keys(last.files).length > 0;
    if (gotFiles || !last.closedEarly || attempt === maxAttempts) {
      return { files: last.files, previewUrl: last.previewUrl, projectName: last.projectName };
    }

    console.warn(`[vibesdkFileCollector] WS dropped with no files (attempt ${attempt}/${maxAttempts}), retrying`);
    handlers.onRetry?.(attempt, maxAttempts);
    await new Promise((r) => setTimeout(r, 1500 * attempt));

    try {
      const res = await fetch(`${supabaseUrl}/functions/v1/vibesdk-ticket`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify({ agentId: initial.agentId }),
      });
      if (!res.ok) throw new Error(`ticket refresh failed: ${res.status}`);
      const fresh = await res.json();
      ticket = fresh.ticket;
      if (fresh.wsUrl) wsUrl = fresh.wsUrl;
    } catch (e) {
      console.error('[vibesdkFileCollector] Could not refresh WS ticket:', e);
      return { files: last.files, previewUrl: last.previewUrl, projectName: last.projectName };
    }
  }

  return { files: last?.files ?? {}, previewUrl: last?.previewUrl, projectName: last?.projectName };
}
