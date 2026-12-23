import { useEffect, useState } from 'react';
import ShinyText from './ui/ShinyText';
import loadingSphereDark from '@/assets/loading-sphere-dark.webm';
import loadingSphereLight from '@/assets/loading-sphere-light.webm';
import { useThemeStore } from '@/stores/themeStore';

// Shown only until the generator reports something real. A full build takes
// well over a minute, so a silent screen reads as a freeze.
const warmupMessages = [
  "Analyse de votre demande et compréhension de vos besoins...",
  "Architecture des composants et structure du projet...",
  "Préparation de l'environnement de génération...",
];

interface GeneratingPreviewProps {
  /** Live status from the generator, e.g. "📄 src/components/Hero.tsx". */
  status?: string;
  /** Number of files written so far. */
  fileCount?: number;
}

function formatElapsed(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  return `${Math.floor(seconds / 60)}min ${String(seconds % 60).padStart(2, '0')}s`;
}

export function GeneratingPreview({ status, fileCount = 0 }: GeneratingPreviewProps) {
  const [messageIndex, setMessageIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const { isDark } = useThemeStore();

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % warmupMessages.length);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const tick = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(tick);
  }, []);

  // Prefer the generator's own status so the text tracks reality instead of
  // looping through a canned script while nothing happens.
  const headline = status?.trim() || warmupMessages[messageIndex];

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-card/80 backdrop-blur-sm gap-8 px-4 rounded-xl">
      <div className="flex items-center justify-center">
        <video
          src={isDark ? loadingSphereDark : loadingSphereLight}
          autoPlay
          loop
          muted
          playsInline
          className="w-32 h-32 object-contain"
        />
      </div>

      <div className="max-w-xl text-center space-y-3">
        <h2 key={headline} className="text-sm font-medium animate-fade-in break-words">
          <ShinyText text={headline} disabled={false} speed={3} />
        </h2>

        <p className="text-xs text-muted-foreground tabular-nums">
          {fileCount > 0
            ? `${fileCount} fichier${fileCount > 1 ? 's' : ''} généré${fileCount > 1 ? 's' : ''} · ${formatElapsed(elapsed)}`
            : formatElapsed(elapsed)}
        </p>

        {elapsed > 90 && (
          <p className="text-xs text-muted-foreground/80">
            La génération d'un site complet prend généralement 2 à 3 minutes. Gardez cet onglet ouvert.
          </p>
        )}
      </div>
    </div>
  );
}
