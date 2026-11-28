import { useState } from 'react';
import { BUILTIN_BACKGROUNDS } from '../constants';
import type { BackgroundId } from '../types';

interface BackgroundLayerProps {
  backgroundId: BackgroundId;
  brightness: number;
  darkOverlay: boolean;
  customImageDataUrl: string | null;
}

export function BackgroundLayer({
  backgroundId,
  brightness,
  darkOverlay,
  customImageDataUrl,
}: BackgroundLayerProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const brightnessFactor = Math.min(100, Math.max(20, brightness)) / 100;
  const isPureBlack = backgroundId === 'pure-black';
  const isPhotographic =
    backgroundId === 'deep-forest' ||
    backgroundId === 'mountain-night' ||
    backgroundId === 'rainy-atmosphere' ||
    (backgroundId === 'custom' && Boolean(customImageDataUrl));

  const markImageFailed = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-black select-none"
    >
      {/* Pure Black base */}
      <div className="absolute inset-0 bg-black" />

      {/* Dark Charcoal */}
      <div
        className={`absolute inset-0 transition-opacity duration-700 ease-out ${
          backgroundId === 'dark-charcoal' ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background: 'radial-gradient(circle at 50% 42%, #22242a 0%, #121316 70%, #0b0c0e 100%)',
          filter: `brightness(${0.55 + brightnessFactor * 0.55})`,
        }}
      />

      {/* Midnight Blue */}
      <div
        className={`absolute inset-0 transition-opacity duration-700 ease-out ${
          backgroundId === 'midnight-blue' ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background: 'radial-gradient(circle at 50% 35%, #112752 0%, #071024 62%, #030712 100%)',
          filter: `brightness(${0.55 + brightnessFactor * 0.55})`,
        }}
      />

      {/* Built-in Photographic Backgrounds */}
      {BUILTIN_BACKGROUNDS.filter((bg) => bg.kind === 'photo' && bg.imageSrc).map((bg) => {
        const isActive = backgroundId === bg.id;
        const hasFailed = failedImages[bg.id];

        return (
          <div
            key={bg.id}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${
              isActive ? 'opacity-100' : 'opacity-0'
            }`}
            style={{ background: bg.swatchStyle }}
          >
            {!hasFailed && bg.imageSrc && (
              <img
                src={bg.imageSrc}
                alt=""
                referrerPolicy="no-referrer"
                onError={() => markImageFailed(bg.id)}
                className="h-full w-full object-cover transition-[filter] duration-300 ease-out"
                style={{
                  filter: `brightness(${brightnessFactor})`,
                }}
              />
            )}
          </div>
        );
      })}

      {/* Custom Uploaded Background */}
      {customImageDataUrl && (
        <div
          className={`absolute inset-0 bg-zinc-950 transition-opacity duration-700 ease-out ${
            backgroundId === 'custom' ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <img
            src={customImageDataUrl}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-[filter] duration-300 ease-out"
            style={{
              filter: `brightness(${brightnessFactor})`,
            }}
          />
        </div>
      )}

      {/* Automatic protective contrast scrim over photographic & custom backgrounds */}
      <div
        className={`absolute inset-0 transition-opacity duration-700 ease-out ${
          isPhotographic ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(0, 0, 0, 0.42) 0%, rgba(0, 0, 0, 0.58) 100%)',
        }}
      />

      {/* Optional extra dark overlay (never needed on pure black) */}
      <div
        className={`absolute inset-0 bg-black/40 transition-opacity duration-500 ease-out ${
          !isPureBlack && darkOverlay ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
