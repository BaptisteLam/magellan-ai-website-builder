import { supabase } from '@/integrations/supabase/client';

export type RecoveredFiles = Record<string, string>;

/**
 * Recover the files of a build session straight from its VibeSDK agent.
 *
 * Generation happens on VibeSDK and the agent keeps the whole generated file map
 * in its state. The browser is only a collector — so when its WebSocket dropped
 * mid-run (single-use 15s ticket, closed tab, flaky network) the session was
 * saved with zero files even though the work existed and was still there.
 *
 * Reconnecting replays that state via the `agent_connected` message, which is
 * why a "failed" session can be restored in full.
 */
export async function recoverAgentFiles(
  agentId: string,
  timeoutMs = 25_000,
): Promise<RecoveredFiles> {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  if (!supabaseUrl) throw new Error('VITE_SUPABASE_URL is not configured');

  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Not authenticated');

  const res = await fetch(`${supabaseUrl}/functions/v1/vibesdk-ticket`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({ agentId }),
  });
  if (!res.ok) throw new Error(`Could not obtain a ticket (${res.status})`);

  const { ticket, wsUrl } = await res.json();
  if (!ticket || !wsUrl) throw new Error('Ticket response was incomplete');

  return await new Promise<RecoveredFiles>((resolve, reject) => {
    const files: RecoveredFiles = {};
    let settled = false;
    const ws = new WebSocket(`${wsUrl}?ticket=${ticket}`);

    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { ws.close(); } catch { /* ignore */ }
      resolve(files);
    };

    const timer = setTimeout(finish, timeoutMs);

    ws.onmessage = (event) => {
      let msg: { type?: string; state?: Record<string, unknown>; file?: { filePath?: string; fileContents?: string } };
      try {
        msg = JSON.parse(typeof event.data === 'string' ? event.data : '');
      } catch {
        return;
      }

      // The agent replays its full file map right after the handshake.
      const state = (msg.state ?? msg) as { generatedFilesMap?: Record<string, unknown> };
      const map = state?.generatedFilesMap;
      if (map && typeof map === 'object') {
        for (const [path, value] of Object.entries(map)) {
          const content =
            typeof value === 'string'
              ? value
              : (value as { fileContents?: string })?.fileContents ?? '';
          if (content) files[path.startsWith('/') ? path.slice(1) : path] = content;
        }
        if (Object.keys(files).length > 0) finish();
      }

      if (msg.type === 'file_generated' || msg.type === 'file_regenerated') {
        const f = msg.file;
        if (f?.filePath && f.fileContents) {
          files[f.filePath.startsWith('/') ? f.filePath.slice(1) : f.filePath] = f.fileContents;
        }
      }
    };

    ws.onerror = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(new Error('WebSocket connection to the agent failed'));
    };

    ws.onclose = finish;
  });
}
