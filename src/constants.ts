import type {
  AmbientAudioSettings,
  AmbientSoundTrack,
  BackgroundOption,
  SoundCategoryId,
  TimerMode,
  UserSettings,
} from './types';

export const SETTINGS_STORAGE_KEY = 'still_focus_settings_v1';

export const MAX_SIMULTANEOUS_SOUNDS = 2;

export const DEFAULT_AMBIENT_SETTINGS: AmbientAudioSettings = {
  lastSelectedSoundId: null,
  selectedSounds: [],
  soundVolumes: {},
  masterVolume: 75,
  isMuted: false,
  loopEnabled: true,
};

export const DEFAULT_SETTINGS: UserSettings = {
  language: 'en',
  alarmEnabled: true,
  backgroundId: 'pure-black',
  brightness: 70,
  darkOverlay: true,
  customImageDataUrl: null,
  ambientAudio: DEFAULT_AMBIENT_SETTINGS,
};

export const TIMER_DURATIONS: Record<TimerMode, number> = {
  focus: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
};

export const BUILTIN_BACKGROUNDS: BackgroundOption[] = [
  {
    id: 'pure-black',
    kind: 'solid',
    swatchStyle: '#000000',
  },
  {
    id: 'dark-charcoal',
    kind: 'solid',
    swatchStyle: 'radial-gradient(circle at 50% 35%, #22242a 0%, #111215 100%)',
  },
  {
    id: 'midnight-blue',
    kind: 'gradient',
    swatchStyle: 'radial-gradient(circle at 50% 30%, #10244a 0%, #070d1d 65%, #040711 100%)',
  },
  {
    id: 'deep-forest',
    kind: 'photo',
    imageSrc: '/src/assets/images/bg_deep_forest_1795904055482.jpg',
    swatchStyle: 'linear-gradient(135deg, #0d1f18 0%, #1a3329 100%)',
  },
  {
    id: 'mountain-night',
    kind: 'photo',
    imageSrc: '/src/assets/images/bg_mountain_night_1795904055371.jpg',
    swatchStyle: 'linear-gradient(135deg, #0c1426 0%, #1e2a45 100%)',
  },
  {
    id: 'rainy-atmosphere',
    kind: 'photo',
    imageSrc: '/src/assets/images/bg_rainy_atmosphere_1795904055684.jpg',
    swatchStyle: 'linear-gradient(135deg, #13181f 0%, #242c36 100%)',
  },
];

export const SOUND_CATEGORIES: SoundCategoryId[] = [
  'rain',
  'fireplace',
  'wind',
  'piano',
  'nature',
  'noise',
  'storm',
  'cafe',
];

export const AMBIENT_SOUNDS: AmbientSoundTrack[] = [
  // Rain
  { id: 'gentle-rain', category: 'rain', src: '/audio/rain/gentle-rain.wav' },
  { id: 'steady-rainfall', category: 'rain', src: '/audio/rain/steady-rainfall.wav' },
  { id: 'heavy-rain', category: 'rain', src: '/audio/rain/heavy-rain.wav' },
  // Fireplace
  { id: 'crackling-fireplace', category: 'fireplace', src: '/audio/fireplace/crackling-fireplace.wav' },
  { id: 'burning-wood', category: 'fireplace', src: '/audio/fireplace/burning-wood.wav' },
  // Wind
  { id: 'gentle-breeze', category: 'wind', src: '/audio/wind/gentle-breeze.wav' },
  { id: 'strong-wind', category: 'wind', src: '/audio/wind/strong-wind.wav' },
  // Piano
  { id: 'soft-relaxing-piano', category: 'piano', src: '/audio/piano/soft-relaxing-piano.wav' },
  { id: 'minimal-ambient-piano', category: 'piano', src: '/audio/piano/minimal-ambient-piano.wav' },
  // Nature
  { id: 'forest-ambience', category: 'nature', src: '/audio/nature/forest-ambience.wav' },
  { id: 'birds-singing', category: 'nature', src: '/audio/nature/birds-singing.wav' },
  { id: 'ocean-waves', category: 'nature', src: '/audio/nature/ocean-waves.wav' },
  // Noise
  { id: 'white-noise', category: 'noise', src: '/audio/noise/white-noise.wav' },
  { id: 'brown-noise', category: 'noise', src: '/audio/noise/brown-noise.wav' },
  { id: 'pink-noise', category: 'noise', src: '/audio/noise/pink-noise.wav' },
  // Storm
  { id: 'thunderstorm', category: 'storm', src: '/audio/storm/thunderstorm.wav' },
  { id: 'rain-and-thunder', category: 'storm', src: '/audio/storm/rain-and-thunder.wav' },
  // Café
  { id: 'quiet-cafe', category: 'cafe', src: '/audio/cafe/quiet-cafe.wav' },
];
