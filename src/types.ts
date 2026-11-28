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

export type SoundCategoryId =
  | 'rain'
  | 'fireplace'
  | 'wind'
  | 'piano'
  | 'nature'
  | 'noise'
  | 'storm'
  | 'cafe';

export type AmbientSoundId =
  | 'gentle-rain'
  | 'steady-rainfall'
  | 'heavy-rain'
  | 'crackling-fireplace'
  | 'burning-wood'
  | 'gentle-breeze'
  | 'strong-wind'
  | 'soft-relaxing-piano'
  | 'minimal-ambient-piano'
  | 'forest-ambience'
  | 'birds-singing'
  | 'ocean-waves'
  | 'white-noise'
  | 'brown-noise'
  | 'pink-noise'
  | 'thunderstorm'
  | 'rain-and-thunder'
  | 'quiet-cafe';

export interface AmbientSoundTrack {
  id: AmbientSoundId;
  category: SoundCategoryId;
  src: string;
}

export interface AmbientSoundSlot {
  id: AmbientSoundId;
  volume: number; // 0 - 100
}

export interface AmbientAudioSettings {
  lastSelectedSoundId: AmbientSoundId | null;
  selectedSounds: AmbientSoundSlot[]; // max 2 simultaneous tracks
  soundVolumes: Partial<Record<AmbientSoundId, number>>;
  masterVolume: number; // 0 - 100
  isMuted: boolean;
  loopEnabled: boolean;
}

export interface UserSettings {
  language: Language;
  alarmEnabled: boolean;
  backgroundId: BackgroundId;
  brightness: number; // 20 - 100
  darkOverlay: boolean;
  customImageDataUrl: string | null;
  ambientAudio: AmbientAudioSettings;
}

export interface BackgroundOption {
  id: Exclude<BackgroundId, 'custom'>;
  kind: 'solid' | 'gradient' | 'photo';
  imageSrc?: string;
  swatchStyle: string;
}
