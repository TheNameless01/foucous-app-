import { useState } from 'react';
import {
  AudioLines,
  Bird,
  CloudDrizzle,
  CloudLightning,
  CloudRain,
  Coffee,
  Flame,
  Loader2,
  Music,
  Pause,
  Play,
  Repeat,
  Square,
  Trees,
  Volume2,
  VolumeX,
  Waves,
  Wind,
  X,
} from 'lucide-react';
import { AMBIENT_SOUNDS, SOUND_CATEGORIES } from '../constants';
import type { TranslationStrings } from '../i18n';
import type { AmbientAudioSettings, AmbientSoundId, SoundCategoryId } from '../types';
import type { AmbientPlaybackSnapshot } from '../utils/ambientAudio';

interface BackgroundSoundsSectionProps {
  ambientAudioSettings: AmbientAudioSettings;
  playback: AmbientPlaybackSnapshot;
  onToggleSound: (id: AmbientSoundId) => void;
  onRemoveSound: (id: AmbientSoundId) => void;
  onChangeSoundVolume: (id: AmbientSoundId, volume: number) => void;
  onMasterPlayPause: () => void;
  onMasterStop: () => void;
  onChangeMasterVolume: (volume: number) => void;
  onToggleMute: () => void;
  onToggleLoop: () => void;
  t: TranslationStrings['settings'];
}

function getSoundIcon(id: AmbientSoundId) {
  switch (id) {
    case 'gentle-rain':
      return CloudDrizzle;
    case 'steady-rainfall':
    case 'heavy-rain':
      return CloudRain;
    case 'crackling-fireplace':
    case 'burning-wood':
      return Flame;
    case 'gentle-breeze':
    case 'strong-wind':
      return Wind;
    case 'soft-relaxing-piano':
    case 'minimal-ambient-piano':
      return Music;
    case 'forest-ambience':
      return Trees;
    case 'birds-singing':
      return Bird;
    case 'ocean-waves':
      return Waves;
    case 'white-noise':
    case 'brown-noise':
    case 'pink-noise':
      return AudioLines;
    case 'thunderstorm':
    case 'rain-and-thunder':
      return CloudLightning;
    case 'quiet-cafe':
      return Coffee;
  }
}

export function BackgroundSoundsSection({
  ambientAudioSettings,
  playback,
  onToggleSound,
  onRemoveSound,
  onChangeSoundVolume,
  onMasterPlayPause,
  onMasterStop,
  onChangeMasterVolume,
  onToggleMute,
  onToggleLoop,
  t,
}: BackgroundSoundsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'all' | SoundCategoryId>('all');

  const { selectedSounds, masterVolume, isMuted, loopEnabled } = ambientAudioSettings;
  const hasSelection = selectedSounds.length > 0;
  const isAnyPlaying = playback.playingIds.length > 0;
  const isAnyLoading = playback.loadingIds.length > 0;

  const filteredSounds =
    selectedCategory === 'all'
      ? AMBIENT_SOUNDS
      : AMBIENT_SOUNDS.filter((s) => s.category === selectedCategory);

  const selectedLabelText = hasSelection
    ? selectedSounds.map((slot) => t.ambientSounds[slot.id]).join(' + ')
    : t.ambientNoSound;

  return (
    <section aria-labelledby="settings-ambient-heading" className="space-y-3">
      {/* Section Header */}
      <div className="flex items-center justify-between gap-2">
        <div id="settings-ambient-heading" className="text-xs font-medium text-zinc-400">
          {t.ambientSection}
        </div>
        <span className="font-mono text-[11px] tabular-nums text-zinc-500">
          {selectedSounds.length}/2
        </span>
      </div>

      {/* Compact Master Player Bar */}
      <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
        {/* Current sound indicator + Transport */}
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[11px]">
              <span
                className={`font-medium ${
                  isAnyPlaying ? 'text-red-400' : 'text-zinc-500'
                }`}
              >
                {isAnyLoading
                  ? t.ambientLoading
                  : isAnyPlaying
                    ? t.ambientNowPlaying
                    : hasSelection
                      ? t.ambientReady
                      : t.ambientMixHint}
              </span>
            </div>
            <p className="truncate text-xs font-medium text-zinc-100" title={selectedLabelText}>
              {selectedLabelText}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {/* Master Play / Pause */}
            <button
              type="button"
              onClick={onMasterPlayPause}
              disabled={!hasSelection}
              aria-label={isAnyPlaying ? t.ambientPause : t.ambientPlay}
              title={isAnyPlaying ? t.ambientPause : t.ambientPlay}
              className={`flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/60 disabled:cursor-not-allowed disabled:opacity-35 ${
                isAnyPlaying
                  ? 'bg-red-500 text-white hover:bg-red-600'
                  : 'bg-white/10 text-zinc-100 hover:bg-white/18'
              }`}
            >
              {isAnyPlaying ? (
                <Pause className="h-4 w-4 fill-current" />
              ) : (
                <Play className="h-4 w-4 fill-current" />
              )}
            </button>

            {/* Stop */}
            <button
              type="button"
              onClick={onMasterStop}
              disabled={!isAnyPlaying && !isAnyLoading}
              aria-label={t.ambientStop}
              title={t.ambientStop}
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-zinc-300 transition-colors duration-150 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/60 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
            </button>

            {/* Loop toggle */}
            <button
              type="button"
              onClick={onToggleLoop}
              aria-pressed={loopEnabled}
              aria-label={t.ambientLoop}
              title={t.ambientLoop}
              className={`flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/60 ${
                loopEnabled
                  ? 'bg-red-500/15 text-red-400 hover:bg-red-500/25'
                  : 'text-zinc-500 hover:bg-white/8 hover:text-zinc-300'
              }`}
            >
              <Repeat className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Master Volume & Mute */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleMute}
            aria-pressed={isMuted}
            aria-label={isMuted ? t.ambientUnmute : t.ambientMute}
            title={isMuted ? t.ambientUnmute : t.ambientMute}
            className={`flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-lg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/60 ${
              isMuted
                ? 'bg-red-500/15 text-red-400 hover:bg-red-500/25'
                : 'text-zinc-300 hover:bg-white/8 hover:text-white'
            }`}
          >
            {isMuted || masterVolume === 0 ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </button>

          <div className="flex-1">
            <label htmlFor="ambient-master-volume" className="sr-only">
              {t.ambientMasterVolume}
            </label>
            <input
              id="ambient-master-volume"
              type="range"
              min={0}
              max={100}
              step={1}
              value={isMuted ? 0 : masterVolume}
              onChange={(e) => onChangeMasterVolume(Number(e.target.value))}
              className="minimal-slider minimal-slider-red"
            />
          </div>

          <span className="w-9 shrink-0 text-end font-mono text-[11px] tabular-nums text-zinc-400">
            {isMuted ? 0 : masterVolume}%
          </span>
        </div>
      </div>

      {/* Playback Error */}
      {playback.errorMessage && (
        <p role="alert" className="text-xs text-red-400">
          {t.ambientError}
        </p>
      )}

      {/* Category Filter Tabs */}
      <div
        role="tablist"
        aria-label={t.ambientSection}
        className="flex items-center gap-1 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedCategory === 'all'}
          onClick={() => setSelectedCategory('all')}
          className={`min-h-[34px] shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/60 ${
            selectedCategory === 'all'
              ? 'bg-red-500 text-white'
              : 'bg-white/[0.04] text-zinc-400 hover:bg-white/[0.08] hover:text-zinc-200'
          }`}
        >
          {t.ambientAllCategories}
        </button>

        {SOUND_CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(category)}
              className={`min-h-[34px] shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/60 ${
                active
                  ? 'bg-red-500 text-white'
                  : 'bg-white/[0.04] text-zinc-400 hover:bg-white/[0.08] hover:text-zinc-200'
              }`}
            >
              {t.ambientCategories[category]}
            </button>
          );
        })}
      </div>

      {/* Sound Library List */}
      <div className="max-h-[236px] space-y-1.5 overflow-y-auto pe-1">
        {filteredSounds.map((sound) => {
          const slot = selectedSounds.find((s) => s.id === sound.id);
          const isSelected = Boolean(slot);
          const isPlaying = playback.playingIds.includes(sound.id);
          const isLoading = playback.loadingIds.includes(sound.id);
          const Icon = getSoundIcon(sound.id);
          const label = t.ambientSounds[sound.id];

          return (
            <div
              key={sound.id}
              className={`rounded-xl border transition-colors duration-150 ${
                isPlaying
                  ? 'border-red-500/55 bg-red-500/[0.08]'
                  : isSelected
                    ? 'border-white/20 bg-white/[0.06]'
                    : 'border-white/8 bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.04]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 px-2.5 py-1.5">
                <button
                  type="button"
                  onClick={() => onToggleSound(sound.id)}
                  className="flex min-h-[38px] min-w-0 flex-1 items-center gap-2.5 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/60 rounded-lg px-1"
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 transition-colors ${
                      isPlaying
                        ? 'text-red-400'
                        : isSelected
                          ? 'text-white'
                          : 'text-zinc-400'
                    }`}
                  />
                  <span
                    className={`truncate text-xs font-medium ${
                      isPlaying || isSelected ? 'text-white' : 'text-zinc-300'
                    }`}
                  >
                    {label}
                  </span>
                </button>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onToggleSound(sound.id)}
                    aria-label={isPlaying ? `${t.ambientPause}: ${label}` : `${t.ambientPlay}: ${label}`}
                    className={`flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/60 ${
                      isPlaying
                        ? 'bg-red-500 text-white hover:bg-red-600'
                        : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {isLoading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : isPlaying ? (
                      <Pause className="h-3.5 w-3.5 fill-current" />
                    ) : (
                      <Play className="h-3.5 w-3.5 fill-current" />
                    )}
                  </button>

                  {isSelected && (
                    <button
                      type="button"
                      onClick={() => onRemoveSound(sound.id)}
                      aria-label={`${t.ambientRemove}: ${label}`}
                      title={t.ambientRemove}
                      className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-zinc-400 transition-colors duration-150 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/60"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Independent volume control when sound is selected */}
              {slot && (
                <div className="flex items-center gap-2.5 border-t border-white/6 px-3.5 py-2">
                  <label
                    htmlFor={`sound-vol-${sound.id}`}
                    className="sr-only"
                  >
                    {label} {t.ambientVolume}
                  </label>
                  <Volume2 className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
                  <input
                    id={`sound-vol-${sound.id}`}
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={slot.volume}
                    onChange={(e) => onChangeSoundVolume(sound.id, Number(e.target.value))}
                    className="minimal-slider minimal-slider-red flex-1"
                  />
                  <span className="w-8 shrink-0 text-end font-mono text-[11px] tabular-nums text-zinc-400">
                    {slot.volume}%
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
