export type Language = 'en' | 'fr' | 'ar';

export type BackgroundId =
  | 'pure-black'
  | 'dark-charcoal'
  | 'midnight-blue'
  | 'deep-forest'
  | 'mountain-night'
  | 'rainy-atmosphere'
  | 'custom';

export type TimerMode = 'focus' | 'shortBreak' | 'longBreak';

export interface UserSettings {
  language: Language;
  alarmEnabled: boolean;
  backgroundId: BackgroundId;
  brightness: number; // 20 - 100
  darkOverlay: boolean;
  customImageDataUrl: string | null;
}

export interface BackgroundOption {
  id: Exclude<BackgroundId, 'custom'>;
  kind: 'solid' | 'gradient' | 'photo';
  imageSrc?: string;
  swatchStyle: string;
}
