import type { BackgroundOption, TimerMode, UserSettings } from './types';

export const SETTINGS_STORAGE_KEY = 'still_focus_settings_v1';

export const DEFAULT_SETTINGS: UserSettings = {
  language: 'en',
  alarmEnabled: true,
  backgroundId: 'pure-black',
  brightness: 70,
  darkOverlay: true,
  customImageDataUrl: null,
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
