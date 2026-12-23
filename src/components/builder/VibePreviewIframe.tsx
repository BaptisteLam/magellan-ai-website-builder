import { useState, useRef, useCallback, useEffect, type ReactNode } from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface VibePreviewIframeProps {
  src: string;
  className?: string;
  /**
   * Rendered instead of the error card when the remote preview cannot be
   * displayed at all (sandbox asleep, or the response refuses to be framed).
   * Callers pass the local files preview here so the user still sees their site.
   */
  fallback?: ReactNode;
}

/** How long to wait for the frame to load before declaring the sandbox unreachable. */
const LOAD_TIMEOUT_MS = 12_000;

/** Whether a URL is readable from this page, i.e. worth probing into. */
function isSameOrigin(url: string): boolean {
  try {
    return new URL(url, window.location.href).origin === window.location.origin;
  } catch {
    return false;
  }
}

/**
 * Iframe wrapper for VibeSDK preview URLs.
 *
 * These sandboxes are ephemeral: once one goes idle the host answers with a
 * Cloudflare 522 error page carrying `X-Frame-Options: SAMEORIGIN`, so the
 * browser refuses to render it and the preview pane just stays blank — even
 * though the project's files are sitting right there in the session. When that
 * happens we surface `fallback` (the local files preview) rather than an empty
 * frame.
 */
export function VibePreviewIframe({ src, className = '', fallback }: VibePreviewIframeProps) {
  const [hasError, setHasError] = useState(false);
  const [isUnavailable, setIsUnavailable] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [retryCount, setRetryCount] = useState(0);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const checkTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const loadTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  const handleLoad = useCallback(() => {
    setIsLoading(false);
    if (loadTimeoutRef.current) clearTimeout(loadTimeoutRef.current);

    // Note: a frame refused via X-Frame-Options is indistinguishable from one
    // that loaded fine when probed from here — `load` fires and
    // contentDocument is null in both cases. Detecting the dead-sandbox case
    // client-side is therefore not possible; the caller decides up front
    // whether the URL is worth framing at all (see canUseRemotePreview).

    // Check if the iframe loaded an error page by probing its content.
    // Reading into the frame only works same-origin, and the browser logs a
    // "Blocked a frame ... from accessing a frame" error even when the throw is
    // caught — so probing a sandbox URL produced a console error on every
    // single preview load while never being able to tell us anything. Skip it
    // unless the frame is actually readable.
    if (!isSameOrigin(src)) return;

    if (checkTimeoutRef.current) clearTimeout(checkTimeoutRef.current);
    checkTimeoutRef.current = setTimeout(() => {
      try {
        const iframe = iframeRef.current;
        if (!iframe) return;

        // Try to access iframe document (same-origin only)
        const doc = iframe.contentDocument || iframe.contentWindow?.document;
        if (doc) {
          const bodyText = doc.body?.innerText || '';
          const title = doc.title || '';

          // Detect common error patterns from Cloudflare/Vite
          const errorPatterns = [
            'Internal Server Error',
            'Application error',
            '502 Bad Gateway',
            '503 Service',
            '504 Gateway',
            'ReferenceError',
            'SyntaxError',
            'TypeError',
            'Unexpected token',
          ];

          const isError = errorPatterns.some(
            p => bodyText.includes(p) || title.includes(p)
          );

          if (isError) {
            console.warn('[VibePreviewIframe] Detected error page in iframe');
            setHasError(true);
          }
        }
      } catch {
        // Cross-origin - can't inspect, that's OK
        // We'll rely on the message listener for cross-origin error detection
      }
    }, 2000);
  }, []);

  // Listen for error messages posted from the iframe (Vite error overlay)
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        // Vite sends error events
        if (data?.type === 'error' || data?.type === 'vite:error') {
          console.warn('[VibePreviewIframe] Received error from iframe:', data);
          setHasError(true);
        }
      } catch {
        // Not JSON, ignore
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
      if (checkTimeoutRef.current) clearTimeout(checkTimeoutRef.current);
      if (loadTimeoutRef.current) clearTimeout(loadTimeoutRef.current);
    };
  }, []);

  // Reset error state when src changes, and arm the unreachable-sandbox timer:
  // a 522 can hang without ever firing load or error.
  useEffect(() => {
    setHasError(false);
    setIsUnavailable(false);
    setIsLoading(true);

    if (loadTimeoutRef.current) clearTimeout(loadTimeoutRef.current);
    loadTimeoutRef.current = setTimeout(() => {
      console.warn('[VibePreviewIframe] Preview did not load in time — falling back');
      setIsLoading(false);
      setIsUnavailable(true);
    }, LOAD_TIMEOUT_MS);

    return () => {
      if (loadTimeoutRef.current) clearTimeout(loadTimeoutRef.current);
    };
  }, [src, retryCount]);

  const handleRetry = () => {
    setHasError(false);
    setIsUnavailable(false);
    setIsLoading(true);
    setRetryCount(prev => prev + 1);

    if (iframeRef.current) {
      // Force reload by appending a cache-busting param
      const url = new URL(src);
      url.searchParams.set('_retry', String(retryCount + 1));
      iframeRef.current.src = url.toString();
    }
  };

  // Sandbox unreachable: show the caller's local preview rather than a blank frame.
  if (isUnavailable && fallback) {
    return <>{fallback}</>;
  }

  if (hasError || isUnavailable) {
    return (
      <div className={`w-full h-full flex items-center justify-center ${className}`}
        style={{ backgroundColor: '#1a1a2e' }}
      >
        <div className="text-center max-w-md px-6">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6"
            style={{ backgroundColor: 'rgba(3, 165, 192, 0.15)' }}
          >
            <AlertTriangle className="w-8 h-8" style={{ color: '#03A5C0' }} />
          </div>

          <h2 className="text-xl font-semibold text-white mb-2">
            Preview error
          </h2>
          <p className="text-sm text-slate-400 mb-6">
            The generated site encountered an error while loading.
            This can happen when the AI generates code with missing dependencies.
            Try regenerating with a simpler prompt.
          </p>

          <div className="flex flex-col gap-3">
            <Button
              onClick={handleRetry}
              className="gap-2"
              style={{
                backgroundColor: '#03A5C0',
                color: 'white',
              }}
            >
              <RefreshCw className="w-4 h-4" />
              Retry preview
            </Button>

            <button
              onClick={() => setHasError(false)}
              className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
            >
              Show original page anyway
            </button>
          </div>

          {retryCount > 0 && (
            <p className="text-xs text-slate-500 mt-4">
              Retried {retryCount} time{retryCount > 1 ? 's' : ''}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full h-full relative ${className}`}>
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center z-10"
          style={{ backgroundColor: '#1a1a2e' }}
        >
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin"
              style={{ borderColor: '#03A5C0', borderTopColor: 'transparent' }}
            />
            <p className="text-sm text-slate-400">Loading preview...</p>
          </div>
        </div>
      )}
      <iframe
        ref={iframeRef}
        src={src}
        title="Preview"
        className="w-full h-full border-0"
        sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-modals"
        onLoad={handleLoad}
        onError={() => {
          setIsLoading(false);
          setHasError(true);
        }}
      />
    </div>
  );
}
