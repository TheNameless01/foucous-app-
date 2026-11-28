import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, Settings } from 'lucide-react';
import { BackgroundLayer } from './components/BackgroundLayer';
import { SettingsPanel } from './components/SettingsPanel';
import {
  AMBIENT_SOUNDS,
  DEFAULT_AMBIENT_SETTINGS,
  DEFAULT_SETTINGS,
  MAX_SIMULTANEOUS_SOUNDS,
  SETTINGS_STORAGE_KEY,
  TIMER_DURATIONS,
} from './constants';
import { isRtlLanguage, TRANSLATIONS } from './i18n';
import type {
  AmbientAudioSettings,
  AmbientSoundId,
  AmbientSoundSlot,
  TimerMode,
  UserSettings,
} from './types';
import { ambientAudio, type AmbientPlaybackSnapshot } from './utils/ambientAudio';
import { playAlarmChime } from './utils/sound';

const VALID_SOUND_IDS = new Set<AmbientSoundId>(AMBIENT_SOUNDS.map((s) => s.id));

function clampPercent(value: unknown, fallback: number): number {
  if (typeof value !== 'number' || Number.isNaN(value)) return fallback;
  return Math.min(100, Math.max(0, Math.round(value)));
}

function parseAmbientSettings(raw: unknown): AmbientAudioSettings {
  if (!raw || typeof raw !== 'object') return DEFAULT_AMBIENT_SETTINGS;
  const candidate = raw as Partial<AmbientAudioSettings>;

  const lastSelectedSoundId =
    typeof candidate.lastSelectedSoundId === 'string' &&
    VALID_SOUND_IDS.has(candidate.lastSelectedSoundId as AmbientSoundId)
      ? (candidate.lastSelectedSoundId as AmbientSoundId)
      : null;

  const selectedSounds: AmbientSoundSlot[] = [];
  if (Array.isArray(candidate.selectedSounds)) {
    const seen = new Set<AmbientSoundId>();
    for (const item of candidate.selectedSounds) {
      if (
        item &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        VALID_SOUND_IDS.has(item.id as AmbientSoundId) &&
        !seen.has(item.id as AmbientSoundId)
      ) {
        const soundId = item.id as AmbientSoundId;
        seen.add(soundId);
        selectedSounds.push({
          id: soundId,
          volume: clampPercent(item.volume, 75),
        });
        if (selectedSounds.length >= MAX_SIMULTANEOUS_SOUNDS) break;
      }
    }
  }

  const soundVolumes: Partial<Record<AmbientSoundId, number>> = {};
  if (candidate.soundVolumes && typeof candidate.soundVolumes === 'object') {
    for (const [k, v] of Object.entries(candidate.soundVolumes)) {
      if (VALID_SOUND_IDS.has(k as AmbientSoundId)) {
        soundVolumes[k as AmbientSoundId] = clampPercent(v, 75);
      }
    }
  }

  return {
    lastSelectedSoundId,
    selectedSounds,
    soundVolumes,
    masterVolume: clampPercent(candidate.masterVolume, DEFAULT_AMBIENT_SETTINGS.masterVolume),
    isMuted:
      typeof candidate.isMuted === 'boolean'
        ? candidate.isMuted
        : DEFAULT_AMBIENT_SETTINGS.isMuted,
    loopEnabled:
      typeof candidate.loopEnabled === 'boolean'
        ? candidate.loopEnabled
        : DEFAULT_AMBIENT_SETTINGS.loopEnabled,
  };
}

function loadSavedSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<UserSettings>;

    const language =
      parsed.language === 'en' || parsed.language === 'fr' || parsed.language === 'ar'
        ? parsed.language
        : DEFAULT_SETTINGS.language;

    const validBackgrounds = new Set([
      'pure-black',
      'dark-charcoal',
      'midnight-blue',
      'deep-forest',
      'mountain-night',
      'rainy-atmosphere',
      'custom',
    ]);

    const customImageDataUrl =
      typeof parsed.customImageDataUrl === 'string' &&
      parsed.customImageDataUrl.startsWith('data:image/')
        ? parsed.customImageDataUrl
        : null;

    let backgroundId =
      typeof parsed.backgroundId === 'string' && validBackgrounds.has(parsed.backgroundId)
        ? parsed.backgroundId
        : DEFAULT_SETTINGS.backgroundId;

    if (backgroundId === 'custom' && !customImageDataUrl) {
      backgroundId = DEFAULT_SETTINGS.backgroundId;
    }

    const brightness =
      typeof parsed.brightness === 'number' && !Number.isNaN(parsed.brightness)
        ? Math.min(100, Math.max(20, Math.round(parsed.brightness)))
        : DEFAULT_SETTINGS.brightness;

    return {
      language,
      alarmEnabled:
        typeof parsed.alarmEnabled === 'boolean'
          ? parsed.alarmEnabled
          : DEFAULT_SETTINGS.alarmEnabled,
      backgroundId,
      brightness,
      darkOverlay:
        typeof parsed.darkOverlay === 'boolean' ? parsed.darkOverlay : DEFAULT_SETTINGS.darkOverlay,
      customImageDataUrl,
      ambientAudio: parseAmbientSettings(parsed.ambientAudio),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function formatTime(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const MODES: TimerMode[] = ['focus', 'shortBreak', 'longBreak'];

export default function App() {
  const [settings, setSettings] = useState<UserSettings>(() => loadSavedSettings());
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [ambientPlayback, setAmbientPlayback] = useState<AmbientPlaybackSnapshot>(() =>
    ambientAudio.getSnapshot()
  );

  // Timer state — completely independent from settings panel open/close, visual backgrounds, or ambient audio
  const [mode, setMode] = useState<TimerMode>('focus');
  const [secondsLeft, setSecondsLeft] = useState<number>(TIMER_DURATIONS.focus);
  const [isRunning, setIsRunning] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const targetEndRef = useRef<number | null>(null);
  const alarmEnabledRef = useRef(settings.alarmEnabled);
  alarmEnabledRef.current = settings.alarmEnabled;

  const t = TRANSLATIONS[settings.language];
  const isRtl = isRtlLanguage(settings.language);
  const isPureBlack = settings.backgroundId === 'pure-black';

  // Subscribe to ambient audio playback snapshot
  useEffect(() => {
    return ambientAudio.subscribe(setAmbientPlayback);
  }, []);

  // Sync restored ambient audio parameters (WITHOUT starting playback on startup)
  useEffect(() => {
    const { masterVolume, isMuted, loopEnabled, selectedSounds } = settings.ambientAudio;
    ambientAudio.setMasterVolume(masterVolume);
    ambientAudio.setMuted(isMuted);
    ambientAudio.setLoopEnabled(loopEnabled);
    selectedSounds.forEach((slot) => {
      ambientAudio.setTrackVolume(slot.id, slot.volume);
    });
    // Only run once on mount to initialize restored parameters silently
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync HTML dir & lang attributes for proper RTL/LTR behavior
  useEffect(() => {
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.documentElement.lang = settings.language;
  }, [isRtl, settings.language]);

  // Persist settings locally
  const persistSettings = useCallback((next: UserSettings) => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
      setStorageWarning(null);
    } catch {
      setStorageWarning(TRANSLATIONS[next.language].settings.storageError);
    }
  }, []);

  const handleUpdateSettings = useCallback(
    (patch: Partial<UserSettings>) => {
      setSettings((prev) => {
        const next = { ...prev, ...patch };
        persistSettings(next);
        return next;
      });
    },
    [persistSettings]
  );

  const updateAmbientSettings = useCallback(
    (updater: (prev: AmbientAudioSettings) => AmbientAudioSettings) => {
      setSettings((prev) => {
        const nextAmbient = updater(prev.ambientAudio);
        const next: UserSettings = { ...prev, ambientAudio: nextAmbient };
        persistSettings(next);
        return next;
      });
    },
    [persistSettings]
  );

  const handleToggleSound = useCallback(
    (id: AmbientSoundId) => {
      ambientAudio.clearError();
      const current = settings.ambientAudio;
      const existingSlot = current.selectedSounds.find((s) => s.id === id);

      if (existingSlot) {
        const isCurrentlyPlaying = ambientPlayback.playingIds.includes(id);
        if (isCurrentlyPlaying) {
          ambientAudio.pauseTrack(id);
        } else {
          void ambientAudio.playTrack(id, existingSlot.volume);
        }
        updateAmbientSettings((prev) => ({
          ...prev,
          lastSelectedSoundId: id,
        }));
        return;
      }

      const defaultVol = current.soundVolumes[id] ?? 75;
      let nextSelected: AmbientSoundSlot[];

      if (current.selectedSounds.length < MAX_SIMULTANEOUS_SOUNDS) {
        nextSelected = [...current.selectedSounds, { id, volume: defaultVol }];
      } else {
        // Prefer replacing a paused slot first so an active playing track isn't interrupted
        const pausedSlot = current.selectedSounds.find(
          (s) => !ambientPlayback.playingIds.includes(s.id)
        );
        const slotToReplace = pausedSlot ?? current.selectedSounds[0];
        ambientAudio.stopTrack(slotToReplace.id);
        nextSelected = [
          ...current.selectedSounds.filter((s) => s.id !== slotToReplace.id),
          { id, volume: defaultVol },
        ];
      }

      updateAmbientSettings((prev) => ({
        ...prev,
        lastSelectedSoundId: id,
        selectedSounds: nextSelected,
        soundVolumes: { ...prev.soundVolumes, [id]: defaultVol },
      }));

      void ambientAudio.playTrack(id, defaultVol);
    },
    [settings.ambientAudio, ambientPlayback.playingIds, updateAmbientSettings]
  );

  const handleRemoveSound = useCallback(
    (id: AmbientSoundId) => {
      ambientAudio.stopTrack(id);
      updateAmbientSettings((prev) => ({
        ...prev,
        selectedSounds: prev.selectedSounds.filter((s) => s.id !== id),
      }));
    },
    [updateAmbientSettings]
  );

  const handleChangeSoundVolume = useCallback(
    (id: AmbientSoundId, volume: number) => {
      const clamped = clampPercent(volume, 75);
      ambientAudio.setTrackVolume(id, clamped);
      updateAmbientSettings((prev) => ({
        ...prev,
        selectedSounds: prev.selectedSounds.map((s) =>
          s.id === id ? { ...s, volume: clamped } : s
        ),
        soundVolumes: { ...prev.soundVolumes, [id]: clamped },
      }));
    },
    [updateAmbientSettings]
  );

  const handleMasterPlayPause = useCallback(() => {
    ambientAudio.clearError();
    if (ambientPlayback.playingIds.length > 0) {
      ambientAudio.pauseAll();
    } else {
      settings.ambientAudio.selectedSounds.forEach((slot) => {
        void ambientAudio.playTrack(slot.id, slot.volume);
      });
    }
  }, [ambientPlayback.playingIds.length, settings.ambientAudio.selectedSounds]);

  const handleMasterStop = useCallback(() => {
    ambientAudio.clearError();
    ambientAudio.stopAll();
  }, []);

  const handleChangeMasterVolume = useCallback(
    (volume: number) => {
      const clamped = clampPercent(volume, 75);
      if (settings.ambientAudio.isMuted && clamped > 0) {
        ambientAudio.setMuted(false);
      }
      ambientAudio.setMasterVolume(clamped);
      updateAmbientSettings((prev) => ({
        ...prev,
        masterVolume: clamped,
        isMuted: clamped > 0 ? false : prev.isMuted,
      }));
    },
    [settings.ambientAudio.isMuted, updateAmbientSettings]
  );

  const handleToggleMute = useCallback(() => {
    const nextMuted = !settings.ambientAudio.isMuted;
    ambientAudio.setMuted(nextMuted);
    updateAmbientSettings((prev) => ({
      ...prev,
      isMuted: nextMuted,
    }));
  }, [settings.ambientAudio.isMuted, updateAmbientSettings]);

  const handleToggleLoop = useCallback(() => {
    const nextLoop = !settings.ambientAudio.loopEnabled;
    ambientAudio.setLoopEnabled(nextLoop);
    updateAmbientSettings((prev) => ({
      ...prev,
      loopEnabled: nextLoop,
    }));
  }, [settings.ambientAudio.loopEnabled, updateAmbientSettings]);

  const handleResetDefaults = useCallback(() => {
    ambientAudio.stopAll();
    ambientAudio.setMasterVolume(DEFAULT_AMBIENT_SETTINGS.masterVolume);
    ambientAudio.setMuted(DEFAULT_AMBIENT_SETTINGS.isMuted);
    ambientAudio.setLoopEnabled(DEFAULT_AMBIENT_SETTINGS.loopEnabled);
    setSettings(DEFAULT_SETTINGS);
    persistSettings(DEFAULT_SETTINGS);
  }, [persistSettings]);

  // Drift-free timer loop using wall-clock timestamp
  useEffect(() => {
    if (!isRunning) {
      targetEndRef.current = null;
      return;
    }

    targetEndRef.current = Date.now() + secondsLeft * 1000;

    const tick = () => {
      if (targetEndRef.current === null) return;
      const remaining = Math.ceil((targetEndRef.current - Date.now()) / 1000);

      if (remaining <= 0) {
        setSecondsLeft(0);
        setIsRunning(false);
        setIsCompleted(true);
        targetEndRef.current = null;
        if (alarmEnabledRef.current) {
          playAlarmChime();
        }
      } else {
        setSecondsLeft((prev) => (prev !== remaining ? remaining : prev));
      }
    };

    const intervalId = window.setInterval(tick, 250);
    return () => window.clearInterval(intervalId);
    // Intentionally only re-arm when isRunning changes so live secondsLeft updates don't reset interval
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning]);

  // Update browser tab title cleanly during active session
  useEffect(() => {
    if (isRunning) {
      document.title = `${formatTime(secondsLeft)} — ${t.appName}`;
    } else {
      document.title = `${t.appName} — ${t.modes[mode]}`;
    }
  }, [isRunning, secondsLeft, mode, t]);

  const handleToggleRun = useCallback(() => {
    if (isCompleted || secondsLeft === 0) {
      setSecondsLeft(TIMER_DURATIONS[mode]);
      setIsCompleted(false);
      setIsRunning(true);
      return;
    }
    setIsRunning((prev) => !prev);
  }, [isCompleted, secondsLeft, mode]);

  const handleResetTimer = useCallback(() => {
    setIsRunning(false);
    setIsCompleted(false);
    setSecondsLeft(TIMER_DURATIONS[mode]);
  }, [mode]);

  const handleSwitchMode = useCallback((nextMode: TimerMode) => {
    setIsRunning(false);
    setIsCompleted(false);
    setMode(nextMode);
    setSecondsLeft(TIMER_DURATIONS[nextMode]);
  }, []);

  // Spacebar shortcut to start/pause when settings drawer is closed
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isSettingsOpen) return;
      if (event.code !== 'Space') return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'BUTTON' ||
          target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      handleToggleRun();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSettingsOpen, handleToggleRun]);

  const formattedTime = formatTime(secondsLeft);
  const isPausedMidway = !isRunning && !isCompleted && secondsLeft < TIMER_DURATIONS[mode];
  const primaryButtonLabel = isRunning
    ? t.controls.pause
    : isPausedMidway
      ? t.controls.resume
      : t.controls.start;

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-black text-white"
    >
      {/* Dynamic Background Layer */}
      <BackgroundLayer
        backgroundId={settings.backgroundId}
        brightness={settings.brightness}
        darkOverlay={settings.darkOverlay}
        customImageDataUrl={settings.customImageDataUrl}
      />

      {/* Discreet Top-End Settings Trigger */}
      <button
        type="button"
        onClick={() => setIsSettingsOpen((prev) => !prev)}
        aria-label={t.settings.openLabel}
        aria-expanded={isSettingsOpen}
        className="fixed top-4 end-4 z-30 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-white/40 transition-colors duration-200 hover:bg-white/[0.06] hover:text-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 sm:top-6 sm:end-6"
      >
        <Settings className="h-[18px] w-[18px] stroke-[1.75]" />
      </button>

      {/* Pure Minimalist Focus Screen */}
      <main className="relative z-10 flex w-full max-w-2xl flex-col items-center px-6 py-12 text-center">
        {/* Quiet Mode Selector */}
        <nav
          aria-label="Timer modes"
          className="mb-8 flex items-center justify-center gap-6 sm:mb-10 sm:gap-8"
        >
          {MODES.map((m) => {
            const active = mode === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => handleSwitchMode(m)}
                aria-current={active ? 'true' : undefined}
                className={`min-h-[44px] border-b py-2 text-xs font-medium tracking-wide whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 sm:text-sm ${
                  active
                    ? 'border-white/75 text-white'
                    : 'border-transparent text-white/45 hover:text-white/80'
                }`}
              >
                {t.modes[m]}
              </button>
            );
          })}
        </nav>

        {/* Focal Timer Display */}
        <div
          aria-live="off"
          className={`font-timer select-none text-[clamp(4.5rem,17vw,9.5rem)] leading-none font-light tracking-tight text-white ${
            isPureBlack ? '' : 'drop-shadow-[0_2px_24px_rgba(0,0,0,0.65)]'
          }`}
          dir="ltr"
        >
          {formattedTime}
        </div>

        {/* Subtle Completion Cue */}
        <div className="mt-4 h-6">
          {isCompleted && (
            <p role="status" className="text-xs font-medium tracking-wide text-white/75 sm:text-sm">
              {t.controls.sessionComplete}
            </p>
          )}
        </div>

        {/* Minimalist Timer Controls */}
        <div className="mt-6 flex items-center justify-center gap-3 sm:mt-8">
          <button
            type="button"
            onClick={handleToggleRun}
            className="min-h-[46px] min-w-[128px] rounded-full border border-white/20 bg-white/[0.08] px-7 py-2.5 text-sm font-medium text-white backdrop-blur-sm transition-all duration-150 hover:border-white/35 hover:bg-white/[0.15] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
          >
            {primaryButtonLabel}
          </button>

          {(isRunning || isPausedMidway || isCompleted) && (
            <button
              type="button"
              onClick={handleResetTimer}
              aria-label={t.controls.reset}
              title={t.controls.reset}
              className="flex min-h-[46px] min-w-[46px] items-center justify-center rounded-full border border-white/10 bg-transparent text-white/50 transition-colors duration-150 hover:border-white/25 hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
        </div>
      </main>

      {/* Compact Settings Panel */}
      <SettingsPanel
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onResetDefaults={handleResetDefaults}
        ambientPlayback={ambientPlayback}
        onToggleSound={handleToggleSound}
        onRemoveSound={handleRemoveSound}
        onChangeSoundVolume={handleChangeSoundVolume}
        onMasterPlayPause={handleMasterPlayPause}
        onMasterStop={handleMasterStop}
        onChangeMasterVolume={handleChangeMasterVolume}
        onToggleMute={handleToggleMute}
        onToggleLoop={handleToggleLoop}
        t={t.settings}
        storageWarning={storageWarning}
        onClearStorageWarning={() => setStorageWarning(null)}
      />
    </div>
  );
}
