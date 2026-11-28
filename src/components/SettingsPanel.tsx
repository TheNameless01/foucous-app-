import { useEffect, useRef, useState } from 'react';
import { Check, ImagePlus, RotateCcw, Trash2, Volume2, X } from 'lucide-react';
import { BUILTIN_BACKGROUNDS } from '../constants';
import type { TranslationStrings } from '../i18n';
import type { AmbientSoundId, BackgroundId, Language, UserSettings } from '../types';
import type { AmbientPlaybackSnapshot } from '../utils/ambientAudio';
import { processCustomBackgroundFile } from '../utils/imageProcessor';
import { playAlarmChime } from '../utils/sound';
import { BackgroundSoundsSection } from './BackgroundSoundsSection';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  settings: UserSettings;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onResetDefaults: () => void;
  ambientPlayback: AmbientPlaybackSnapshot;
  onToggleSound: (id: AmbientSoundId) => void;
  onRemoveSound: (id: AmbientSoundId) => void;
  onChangeSoundVolume: (id: AmbientSoundId, volume: number) => void;
  onMasterPlayPause: () => void;
  onMasterStop: () => void;
  onChangeMasterVolume: (volume: number) => void;
  onToggleMute: () => void;
  onToggleLoop: () => void;
  t: TranslationStrings['settings'];
  storageWarning: string | null;
  onClearStorageWarning: () => void;
}

const LANGUAGES: Language[] = ['en', 'fr', 'ar'];

export function SettingsPanel({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onResetDefaults,
  ambientPlayback,
  onToggleSound,
  onRemoveSound,
  onChangeSoundVolume,
  onMasterPlayPause,
  onMasterStop,
  onChangeMasterVolume,
  onToggleMute,
  onToggleLoop,
  t,
  storageWarning,
  onClearStorageWarning,
}: SettingsPanelProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const previewTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      if (previewTimeoutRef.current !== null) {
        window.clearTimeout(previewTimeoutRef.current);
      }
    };
  }, []);

  if (!isOpen) return null;

  const handlePreviewSound = () => {
    const duration = playAlarmChime();
    setIsPlayingPreview(true);
    if (previewTimeoutRef.current !== null) {
      window.clearTimeout(previewTimeoutRef.current);
    }
    previewTimeoutRef.current = window.setTimeout(() => {
      setIsPlayingPreview(false);
    }, Math.max(800, duration));
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setUploadError(null);
    onClearStorageWarning();

    try {
      const dataUrl = await processCustomBackgroundFile(file);
      onUpdateSettings({
        customImageDataUrl: dataUrl,
        backgroundId: 'custom',
      });
    } catch {
      setUploadError(t.uploadError);
    }
  };

  const handleSelectBackground = (id: BackgroundId) => {
    setUploadError(null);
    onClearStorageWarning();
    onUpdateSettings({ backgroundId: id });
  };

  const handleRemoveCustom = () => {
    onClearStorageWarning();
    onUpdateSettings({
      customImageDataUrl: null,
      backgroundId: settings.backgroundId === 'custom' ? 'pure-black' : settings.backgroundId,
    });
  };

  const isPureBlack = settings.backgroundId === 'pure-black';

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-black/45 p-3 backdrop-blur-[2px] sm:block sm:p-0"
      onMouseDown={(e) => {
        if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
          onClose();
        }
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={t.title}
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-white/12 bg-zinc-950/94 text-zinc-100 shadow-2xl backdrop-blur-xl sm:fixed sm:top-16 sm:end-6 sm:w-[400px]"
      >
        <div className="max-h-[84dvh] overflow-y-auto p-5 sm:max-h-[calc(100vh-5.5rem)]">
          {/* Header */}
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="text-base font-semibold tracking-tight text-white">{t.title}</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.closeLabel}
              className="flex min-h-[44px] min-w-[44px] -me-2 items-center justify-center rounded-xl text-zinc-400 transition-colors duration-150 hover:bg-white/8 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-5">
            {/* 1. Language selector */}
            <section aria-labelledby="settings-language-heading">
              <div
                id="settings-language-heading"
                className="mb-2 text-xs font-medium text-zinc-400"
              >
                {t.languageLabel}
              </div>
              <div className="grid grid-cols-3 gap-1 rounded-xl bg-white/[0.05] p-1">
                {LANGUAGES.map((lang) => {
                  const active = settings.language === lang;
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => onUpdateSettings({ language: lang })}
                      aria-pressed={active}
                      className={`min-h-[40px] rounded-lg px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 ${
                        active
                          ? 'bg-white text-zinc-950 shadow-sm'
                          : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'
                      }`}
                    >
                      {t.languages[lang]}
                    </button>
                  );
                })}
              </div>
            </section>

            <div className="h-px bg-white/8" />

            {/* 2 & 3. Alarm toggle & preview */}
            <section aria-labelledby="settings-alarm-heading" className="space-y-3">
              <div id="settings-alarm-heading" className="text-xs font-medium text-zinc-400">
                {t.alarmSection}
              </div>

              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor="alarm-toggle"
                  className="cursor-pointer text-sm font-medium text-zinc-100"
                >
                  {t.alarmToggle}
                </label>
                <button
                  id="alarm-toggle"
                  type="button"
                  role="switch"
                  aria-checked={settings.alarmEnabled}
                  onClick={() => onUpdateSettings({ alarmEnabled: !settings.alarmEnabled })}
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border border-transparent transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 ${
                    settings.alarmEnabled ? 'bg-white' : 'bg-white/15'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 rounded-full transition-transform duration-200 ${
                      settings.alarmEnabled
                        ? 'translate-x-6 rtl:-translate-x-6 bg-zinc-950'
                        : 'translate-x-0.5 rtl:-translate-x-0.5 bg-zinc-300'
                    }`}
                  />
                </button>
              </div>

              <button
                type="button"
                onClick={handlePreviewSound}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-medium text-zinc-200 transition-colors duration-150 hover:bg-white/[0.09] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
              >
                <Volume2 className={`h-4 w-4 ${isPlayingPreview ? 'text-white' : 'text-zinc-400'}`} />
                <span className="whitespace-nowrap">
                  {isPlayingPreview ? t.alarmPlaying : t.alarmPreview}
                </span>
              </button>
            </section>

            <div className="h-px bg-white/8" />

            {/* Background Sounds */}
            <BackgroundSoundsSection
              ambientAudioSettings={settings.ambientAudio}
              playback={ambientPlayback}
              onToggleSound={onToggleSound}
              onRemoveSound={onRemoveSound}
              onChangeSoundVolume={onChangeSoundVolume}
              onMasterPlayPause={onMasterPlayPause}
              onMasterStop={onMasterStop}
              onChangeMasterVolume={onChangeMasterVolume}
              onToggleMute={onToggleMute}
              onToggleLoop={onToggleLoop}
              t={t}
            />

            <div className="h-px bg-white/8" />

            {/* 4. Background selection */}
            <section aria-labelledby="settings-bg-heading" className="space-y-3.5">
              <div id="settings-bg-heading" className="text-xs font-medium text-zinc-400">
                {t.backgroundSection}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {BUILTIN_BACKGROUNDS.map((bg) => {
                  const active = settings.backgroundId === bg.id;
                  const label = t.backgrounds[bg.id];
                  return (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => handleSelectBackground(bg.id)}
                      aria-pressed={active}
                      className="group flex flex-col items-stretch text-start focus-visible:outline-none"
                    >
                      <div
                        className={`relative aspect-[16/10] w-full overflow-hidden rounded-lg border transition-all duration-150 group-focus-visible:ring-2 group-focus-visible:ring-white/60 ${
                          active
                            ? 'border-white ring-1 ring-white'
                            : 'border-white/12 group-hover:border-white/35'
                        }`}
                        style={{ background: bg.swatchStyle }}
                      >
                        {bg.imageSrc && (
                          <img
                            src={bg.imageSrc}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        )}
                        {active && (
                          <span className="absolute end-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-white text-zinc-950 shadow">
                            <Check className="h-2.5 w-2.5 stroke-[3]" />
                          </span>
                        )}
                      </div>
                      <span
                        className={`mt-1.5 truncate text-[11px] transition-colors ${
                          active ? 'font-medium text-white' : 'text-zinc-400 group-hover:text-zinc-200'
                        }`}
                      >
                        {label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Custom Image Upload */}
              <div className="space-y-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {settings.customImageDataUrl ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSelectBackground('custom')}
                      aria-pressed={settings.backgroundId === 'custom'}
                      className={`flex min-h-[44px] flex-1 items-center gap-2.5 overflow-hidden rounded-xl border px-2.5 py-1.5 text-start transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 ${
                        settings.backgroundId === 'custom'
                          ? 'border-white bg-white/10 text-white'
                          : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25 hover:text-white'
                      }`}
                    >
                      <img
                        src={settings.customImageDataUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="h-7 w-10 shrink-0 rounded object-cover"
                      />
                      <span className="truncate text-xs font-medium">{t.backgrounds.custom}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      aria-label={t.replaceCustom}
                      title={t.replaceCustom}
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-zinc-300 transition-colors hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                    >
                      <ImagePlus className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={handleRemoveCustom}
                      aria-label={t.removeCustom}
                      title={t.removeCustom}
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-white/18 bg-white/[0.02] px-4 py-2 text-xs font-medium text-zinc-300 transition-colors duration-150 hover:border-white/35 hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                  >
                    <ImagePlus className="h-4 w-4 text-zinc-400" />
                    <span className="whitespace-nowrap">{t.uploadCustom}</span>
                  </button>
                )}

                {uploadError && (
                  <p role="alert" className="text-xs text-red-300">
                    {uploadError}
                  </p>
                )}

                {storageWarning && (
                  <p role="status" className="text-xs text-amber-300">
                    {storageWarning}
                  </p>
                )}
              </div>

              {/* 5. Background Brightness Slider */}
              <div className={`space-y-2 pt-1 ${isPureBlack ? 'opacity-45' : ''}`}>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="brightness-slider" className="font-medium text-zinc-300">
                    {t.brightness}
                  </label>
                  <span className="font-mono tabular-nums text-zinc-400">
                    {settings.brightness}%
                  </span>
                </div>
                <input
                  id="brightness-slider"
                  type="range"
                  min={20}
                  max={100}
                  step={1}
                  value={settings.brightness}
                  disabled={isPureBlack}
                  onChange={(e) => onUpdateSettings({ brightness: Number(e.target.value) })}
                  className="minimal-slider disabled:cursor-not-allowed"
                />
              </div>

              {/* Optional Dark Overlay */}
              <div
                className={`flex items-center justify-between gap-3 pt-1 ${
                  isPureBlack ? 'opacity-45' : ''
                }`}
              >
                <label
                  htmlFor="dark-overlay-toggle"
                  className={`text-sm font-medium text-zinc-200 ${
                    isPureBlack ? 'cursor-not-allowed' : 'cursor-pointer'
                  }`}
                >
                  {t.darkOverlay}
                </label>
                <button
                  id="dark-overlay-toggle"
                  type="button"
                  role="switch"
                  disabled={isPureBlack}
                  aria-checked={settings.darkOverlay}
                  onClick={() => onUpdateSettings({ darkOverlay: !settings.darkOverlay })}
                  className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border border-transparent transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 disabled:cursor-not-allowed ${
                    settings.darkOverlay ? 'bg-white' : 'bg-white/15'
                  } ${isPureBlack ? '' : 'cursor-pointer'}`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 rounded-full transition-transform duration-200 ${
                      settings.darkOverlay
                        ? 'translate-x-6 rtl:-translate-x-6 bg-zinc-950'
                        : 'translate-x-0.5 rtl:-translate-x-0.5 bg-zinc-300'
                    }`}
                  />
                </button>
              </div>
            </section>

            <div className="h-px bg-white/8" />

            {/* 6. Reset settings to defaults */}
            <button
              type="button"
              onClick={() => {
                setUploadError(null);
                onResetDefaults();
              }}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-medium text-zinc-400 transition-colors duration-150 hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="whitespace-nowrap">{t.resetDefaults}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
