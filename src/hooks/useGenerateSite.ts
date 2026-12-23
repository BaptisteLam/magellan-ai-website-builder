import { useState, useRef, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import {
  collectFilesWithRetry,
  finalizeGeneration,
  type GeneratedFiles,
} from '@/lib/vibesdkFileCollector';

// ============= Types =============

export interface GenerateSiteParams {
  prompt: string;
  sessionId: string;
}

export type { GeneratedFiles };

export interface GenerateSiteResult {
  success: boolean;
  files: GeneratedFiles;
  tokens: {
    input: number;
    output: number;
    total: number;
  };
  duration: number;
}

// Réutiliser le type de agent.ts pour la compatibilité
import { GenerationEvent } from '@/types/agent';
export type { GenerationEvent };

export interface UseGenerateSiteOptions {
  onProgress?: (content: string) => void;
  onFiles?: (files: GeneratedFiles) => void;
  onTokens?: (tokens: { input: number; output: number; total: number }) => void;
  onError?: (error: string) => void;
  onComplete?: (result: GenerateSiteResult) => void;
  onGenerationEvent?: (event: GenerationEvent) => void;
  onProjectName?: (name: string) => void;
  onPreviewUrl?: (url: string) => void;
}

// ============= Hook =============

export function useGenerateSite() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState('');

  const abortControllerRef = useRef<AbortController | null>(null);

  const abort = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  const generateSite = useCallback(async (
    params: GenerateSiteParams,
    options: UseGenerateSiteOptions = {}
  ): Promise<GenerateSiteResult | null> => {
    const { prompt, sessionId } = params;
    const { onProgress, onFiles, onTokens, onError, onComplete, onGenerationEvent, onProjectName, onPreviewUrl } = options;

    setIsGenerating(true);
    setProgress('Starting generation...');

    onGenerationEvent?.({
      type: 'analyze',
      message: 'Analyse de votre demande...',
      status: 'in-progress'
    });

    abortControllerRef.current = new AbortController();

    const startTime = Date.now();

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        throw new Error('Not authenticated');
      }

      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      if (!supabaseUrl) {
        throw new Error('VITE_SUPABASE_URL not configured');
      }
      console.log('[useGenerateSite] Starting generation:', {
        promptLength: prompt.length,
        sessionId,
      });

      const callGenerator = (fn: string) => fetch(`${supabaseUrl}/functions/v1/${fn}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ prompt, sessionId }),
        signal: abortControllerRef.current?.signal,
      });

      // Step 1: Call edge function to create agent + get WS ticket
      let response = await callGenerator('vibesdk-chat');

      if (!response.ok) {
        const errorText = await response.text();

        // VibeSDK's hosted instance caps new apps at 3 per 24 hours, and that
        // quota is tied to the API key — so it is shared by everyone using this
        // deployment, and once it is spent nobody can create a site until the
        // window rolls. Rather than leave the product unusable, fall back to
        // generating straight from Claude: the result is a static multi-file
        // site instead of a sandboxed React app, but it has no such cap and its
        // SSE events are the same shape the parser below already reads.
        // A 429 for the user's own message allowance is not retried — a second
        // generator would not give them more messages.
        const isProviderRateLimit = response.status === 429
          && !/Message limit reached/i.test(errorText);

        if (!isProviderRateLimit) {
          throw new Error(`HTTP ${response.status}: ${errorText}`);
        }

        console.warn('[useGenerateSite] VibeSDK app quota exhausted, falling back to direct generation');
        setProgress('⚡ Générateur principal saturé, basculement...');
        onGenerationEvent?.({
          type: 'thought',
          message: 'Générateur principal saturé — bascule sur le générateur de secours...',
          status: 'in-progress',
        });

        response = await callGenerator('generate-site');

        if (!response.ok) {
          // The fallback failed too. Surface the original rate-limit error,
          // since that is the one the user can actually act on.
          console.error('[useGenerateSite] Fallback generator failed:', await response.text());
          throw new Error(`HTTP 429: ${errorText}`);
        }
      }

      if (!response.body) {
        throw new Error('No response body');
      }

      // Step 2: Parse SSE stream from edge function
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let finalResult: GenerateSiteResult | null = null;
      let accumulatedContent = '';

      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          console.log('[useGenerateSite] SSE stream completed');
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const eventStr of events) {
          if (!eventStr.trim()) continue;

          const lines = eventStr.split('\n');

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;

            const dataStr = line.slice(6);

            try {
              const data = JSON.parse(dataStr);

              switch (data.type) {
                case 'start':
                  console.log('[useGenerateSite] Generation started:', data.data);
                  setProgress('🎨 Creating your site...');
                  onGenerationEvent?.({
                    type: 'analyze',
                    message: 'Analyse de votre demande...',
                    status: 'completed'
                  });
                  onGenerationEvent?.({
                    type: 'thought',
                    message: 'Génération du code en cours...',
                    status: 'in-progress'
                  });
                  break;

                case 'ws_connect': {
                  // ===== KEY EVENT: Connect to VibeSDK WebSocket =====
                  const { wsUrl, ticket, agentId } = data.data;
                  let lastSnapshotAt = 0;
                  console.log(`[useGenerateSite] Connecting to VibeSDK WebSocket (agent: ${agentId})`);
                  setProgress('🔌 Connexion à VibeSDK...');

                  onGenerationEvent?.({
                    type: 'thought',
                    message: 'Connexion au serveur de génération...',
                    status: 'completed'
                  });

                  onGenerationEvent?.({
                    type: 'write',
                    message: 'Génération des fichiers en cours...',
                    status: 'in-progress'
                  });

                  try {
                    const wsResult = await collectFilesWithRetry(
                      { wsUrl, ticket, agentId, initialAction: { type: 'generate_all' } },
                      supabaseUrl,
                      session.access_token,
                      {
                        onFileGenerated: (filePath) => {
                          setProgress(`📄 ${filePath}`);
                        },
                        onPhaseUpdate: (message) => {
                          setProgress(`⚡ ${message}`);
                        },
                        signal: abortControllerRef.current?.signal,
                        onGenerationEvent,
                        onFilesSnapshot: (snapshot) => {
                          const now = Date.now();
                          if (now - lastSnapshotAt < 4000) return;
                          lastSnapshotAt = now;
                          void supabase
                            .from('build_sessions')
                            .update({ project_files: snapshot, updated_at: new Date().toISOString() })
                            .eq('id', sessionId)
                            .then(undefined, (e) =>
                              console.warn('[useGenerateSite] snapshot save failed:', e),
                            );
                        },
                        onRetry: (attempt, max) => {
                          setProgress(`🔄 Connexion perdue, nouvelle tentative (${attempt}/${max})...`);
                          onGenerationEvent?.({
                            type: 'thought',
                            message: `Connexion interrompue — nouvelle tentative (${attempt}/${max})`,
                            status: 'in-progress',
                          });
                        },
                      },
                    );

                    const { files, previewUrl, projectName } = wsResult;

                    // Notify with previewUrl if available
                    if (previewUrl) {
                      console.log('[useGenerateSite] Preview URL from VibeSDK:', previewUrl);
                      onPreviewUrl?.(previewUrl);
                    }

                    if (Object.keys(files).length > 0) {
                      console.log(`[useGenerateSite] Got ${Object.keys(files).length} files from WebSocket`);

                      onFiles?.(files);
                      setProgress('✅ Files created successfully');

                      if (projectName) {
                        onProjectName?.(projectName);
                      }

                      const duration = Date.now() - startTime;
                      finalResult = {
                        success: true,
                        files,
                        tokens: { input: 0, output: 0, total: 0 },
                        duration,
                      };

                      onGenerationEvent?.({
                        type: 'complete',
                        message: 'Site généré avec succès!',
                        status: 'completed'
                      });

                      onComplete?.(finalResult);
                      setProgress('✨ Site ready!');

                      // Save files to DB
                      try {
                        await supabase
                          .from('build_sessions')
                          .update({
                            project_files: files,
                            updated_at: new Date().toISOString(),
                          })
                          .eq('id', sessionId);
                      } catch (dbError) {
                        console.warn('[useGenerateSite] Failed to save files to DB:', dbError);
                      }

                      // The row is created as 'pending' by the edge function and
                      // collection finishes in the browser, so nothing closed it
                      // out: every generation stayed 'pending' forever.
                      await finalizeGeneration(sessionId, 'completed');
                    } else {
                      console.warn('[useGenerateSite] No files from WebSocket');
                      await finalizeGeneration(sessionId, 'failed');
                      onError?.('No files generated. Please try again.');
                      setProgress('❌ No files generated');
                    }
                  } catch (wsError) {
                    if (wsError instanceof DOMException && wsError.name === 'AbortError') {
                      throw wsError;
                    }
                    console.error('[useGenerateSite] WebSocket error:', wsError);
                    onError?.(`WebSocket error: ${wsError instanceof Error ? wsError.message : 'Unknown'}`);
                    setProgress('❌ Connection failed');
                  }
                  break;
                }

                case 'stream':
                  if (data.data?.content) {
                    accumulatedContent += data.data.content;
                    onProgress?.(accumulatedContent);
                  }
                  break;

                case 'files':
                  console.log('[useGenerateSite] Files parsed:', {
                    count: Object.keys(data.data.files || {}).length,
                  });
                  if (data.data.files) {
                    Object.keys(data.data.files).forEach(filePath => {
                      onGenerationEvent?.({
                        type: 'create',
                        file: filePath,
                        message: `Fichier créé: ${filePath}`,
                        status: 'completed'
                      });
                    });
                    onFiles?.(data.data.files);
                    setProgress('✅ Files created successfully');
                  }
                  break;

                case 'tokens':
                  if (data.data) {
                    onTokens?.(data.data);
                  }
                  break;

                case 'complete':
                  if (!finalResult) {
                    const duration = Date.now() - startTime;
                    finalResult = {
                      success: true,
                      files: data.data.files || {},
                      tokens: data.data.tokens || { input: 0, output: 0, total: 0 },
                      duration,
                    };

                    onGenerationEvent?.({
                      type: 'complete',
                      message: 'Site généré avec succès!',
                      status: 'completed'
                    });

                    onComplete?.(finalResult);
                    setProgress('✨ Site ready!');
                  }
                  break;

                case 'generation_event':
                  if (data.data) {
                    onGenerationEvent?.(data.data);
                  }
                  break;

                case 'project_name':
                  if (data.data?.name) {
                    onProjectName?.(data.data.name);
                  }
                  break;

                case 'credits':
                  console.log('[useGenerateSite] Credits:', data.data);
                  break;

                case 'error':
                  console.error('[useGenerateSite] Error:', data.data.message);
                  onError?.(data.data.message || 'Unknown error');
                  setProgress('❌ Generation failed');
                  break;

                default:
                  console.log('[useGenerateSite] Unknown event:', data.type);
              }
            } catch (parseError) {
              console.error('[useGenerateSite] Failed to parse event:', parseError, dataStr);
            }
          }
        }
      }

      return finalResult;

    } catch (error) {
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          console.log('[useGenerateSite] Request aborted');
          setProgress('Cancelled');
        } else {
          console.error('[useGenerateSite] Error:', error);
          onError?.(error.message);
          setProgress('Failed');
        }
      } else {
        console.error('[useGenerateSite] Unknown error:', error);
        onError?.('Unknown error occurred');
        setProgress('Failed');
      }
      return null;

    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  }, []);

  return {
    generateSite,
    abort,
    isGenerating,
    progress,
  };
}

export default useGenerateSite;
