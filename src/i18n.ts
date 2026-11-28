import type { AmbientSoundId, BackgroundId, Language, SoundCategoryId } from './types';

export interface TranslationStrings {
  appName: string;
  modes: {
    focus: string;
    shortBreak: string;
    longBreak: string;
  };
  controls: {
    start: string;
    pause: string;
    resume: string;
    reset: string;
    sessionComplete: string;
  };
  settings: {
    openLabel: string;
    closeLabel: string;
    title: string;
    languageLabel: string;
    languages: Record<Language, string>;
    alarmSection: string;
    alarmToggle: string;
    alarmPreview: string;
    alarmPlaying: string;
    ambientSection: string;
    ambientAllCategories: string;
    ambientMasterVolume: string;
    ambientMute: string;
    ambientUnmute: string;
    ambientLoop: string;
    ambientPlay: string;
    ambientPause: string;
    ambientResume: string;
    ambientStop: string;
    ambientRemove: string;
    ambientNoSound: string;
    ambientNowPlaying: string;
    ambientReady: string;
    ambientMixHint: string;
    ambientVolume: string;
    ambientLoading: string;
    ambientError: string;
    ambientCategories: Record<SoundCategoryId, string>;
    ambientSounds: Record<AmbientSoundId, string>;
    backgroundSection: string;
    backgrounds: Record<BackgroundId, string>;
    uploadCustom: string;
    replaceCustom: string;
    removeCustom: string;
    brightness: string;
    darkOverlay: string;
    resetDefaults: string;
    uploadError: string;
    storageError: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationStrings> = {
  en: {
    appName: 'Still',
    modes: {
      focus: 'Focus',
      shortBreak: 'Short Break',
      longBreak: 'Long Break',
    },
    controls: {
      start: 'Start',
      pause: 'Pause',
      resume: 'Resume',
      reset: 'Reset',
      sessionComplete: 'Session complete',
    },
    settings: {
      openLabel: 'Open settings',
      closeLabel: 'Close settings',
      title: 'Settings',
      languageLabel: 'Language',
      languages: {
        en: 'English',
        fr: 'Français',
        ar: 'العربية',
      },
      alarmSection: 'Sound',
      alarmToggle: 'Alarm sound',
      alarmPreview: 'Preview sound',
      alarmPlaying: 'Playing...',
      ambientSection: 'Background Sounds',
      ambientAllCategories: 'All',
      ambientMasterVolume: 'Master volume',
      ambientMute: 'Mute',
      ambientUnmute: 'Unmute',
      ambientLoop: 'Loop',
      ambientPlay: 'Play',
      ambientPause: 'Pause',
      ambientResume: 'Resume',
      ambientStop: 'Stop',
      ambientRemove: 'Remove from mix',
      ambientNoSound: 'Select up to 2 sounds to mix',
      ambientNowPlaying: 'Playing',
      ambientReady: 'Paused',
      ambientMixHint: 'Up to 2 sounds at once',
      ambientVolume: 'Volume',
      ambientLoading: 'Loading...',
      ambientError: 'Unable to play this sound. Please try again.',
      ambientCategories: {
        rain: 'Rain',
        fireplace: 'Fireplace',
        wind: 'Wind',
        piano: 'Piano',
        nature: 'Nature',
        noise: 'Noise',
        storm: 'Storm',
        cafe: 'Café',
      },
      ambientSounds: {
        'gentle-rain': 'Gentle rain',
        'steady-rainfall': 'Steady rainfall',
        'heavy-rain': 'Heavy rain',
        'crackling-fireplace': 'Crackling fireplace',
        'burning-wood': 'Burning wood',
        'gentle-breeze': 'Gentle breeze',
        'strong-wind': 'Strong wind',
        'soft-relaxing-piano': 'Soft relaxing piano',
        'minimal-ambient-piano': 'Minimal ambient piano',
        'forest-ambience': 'Forest ambience',
        'birds-singing': 'Birds singing',
        'ocean-waves': 'Ocean waves',
        'white-noise': 'White noise',
        'brown-noise': 'Brown noise',
        'pink-noise': 'Pink noise',
        thunderstorm: 'Thunderstorm',
        'rain-and-thunder': 'Rain and thunder',
        'quiet-cafe': 'Quiet café ambience',
      },
      backgroundSection: 'Background',
      backgrounds: {
        'pure-black': 'Pure Black',
        'dark-charcoal': 'Dark Charcoal',
        'midnight-blue': 'Midnight Blue',
        'deep-forest': 'Deep Forest',
        'mountain-night': 'Mountain Night',
        'rainy-atmosphere': 'Rainy Atmosphere',
        custom: 'Custom Image',
      },
      uploadCustom: 'Upload custom image',
      replaceCustom: 'Change image',
      removeCustom: 'Remove custom image',
      brightness: 'Background brightness',
      darkOverlay: 'Dark overlay',
      resetDefaults: 'Reset settings to defaults',
      uploadError: 'Could not load that image. Please choose a valid image file.',
      storageError: 'Image is too large to save locally, applied for this session only.',
    },
  },
  fr: {
    appName: 'Still',
    modes: {
      focus: 'Concentration',
      shortBreak: 'Pause courte',
      longBreak: 'Pause longue',
    },
    controls: {
      start: 'Démarrer',
      pause: 'Pause',
      resume: 'Reprendre',
      reset: 'Réinitialiser',
      sessionComplete: 'Session terminée',
    },
    settings: {
      openLabel: 'Ouvrir les paramètres',
      closeLabel: 'Fermer les paramètres',
      title: 'Paramètres',
      languageLabel: 'Langue',
      languages: {
        en: 'English',
        fr: 'Français',
        ar: 'العربية',
      },
      alarmSection: 'Sonnerie',
      alarmToggle: 'Alarme sonore',
      alarmPreview: 'Aperçu du son',
      alarmPlaying: 'Lecture...',
      ambientSection: 'Sons d’ambiance',
      ambientAllCategories: 'Tout',
      ambientMasterVolume: 'Volume principal',
      ambientMute: 'Couper le son',
      ambientUnmute: 'Rétablir le son',
      ambientLoop: 'Boucle',
      ambientPlay: 'Lire',
      ambientPause: 'Pause',
      ambientResume: 'Reprendre',
      ambientStop: 'Arrêter',
      ambientRemove: 'Retirer du mix',
      ambientNoSound: 'Sélectionnez jusqu’à 2 sons à mixer',
      ambientNowPlaying: 'En cours',
      ambientReady: 'En pause',
      ambientMixHint: 'Jusqu’à 2 sons simultanés',
      ambientVolume: 'Volume',
      ambientLoading: 'Chargement...',
      ambientError: 'Impossible de lire ce son. Veuillez réessayer.',
      ambientCategories: {
        rain: 'Pluie',
        fireplace: 'Cheminée',
        wind: 'Vent',
        piano: 'Piano',
        nature: 'Nature',
        noise: 'Bruit',
        storm: 'Orage',
        cafe: 'Café',
      },
      ambientSounds: {
        'gentle-rain': 'Pluie douce',
        'steady-rainfall': 'Pluie régulière',
        'heavy-rain': 'Forte pluie',
        'crackling-fireplace': 'Feu de cheminée crépitant',
        'burning-wood': 'Bois qui brûle',
        'gentle-breeze': 'Brise légère',
        'strong-wind': 'Vent fort',
        'soft-relaxing-piano': 'Piano doux et relaxant',
        'minimal-ambient-piano': 'Piano ambiant minimal',
        'forest-ambience': 'Ambiance forêt',
        'birds-singing': 'Chants d’oiseaux',
        'ocean-waves': 'Vagues de l’océan',
        'white-noise': 'Bruit blanc',
        'brown-noise': 'Bruit brun',
        'pink-noise': 'Bruit rose',
        thunderstorm: 'Orage',
        'rain-and-thunder': 'Pluie et tonnerre',
        'quiet-cafe': 'Café calme',
      },
      backgroundSection: 'Arrière-plan',
      backgrounds: {
        'pure-black': 'Noir pur',
        'dark-charcoal': 'Charbon sombre',
        'midnight-blue': 'Bleu nuit',
        'deep-forest': 'Forêt profonde',
        'mountain-night': 'Nuit en montagne',
        'rainy-atmosphere': 'Ambiance pluvieuse',
        custom: 'Image personnalisée',
      },
      uploadCustom: 'Importer une image',
      replaceCustom: 'Changer l’image',
      removeCustom: 'Supprimer l’image personnalisée',
      brightness: 'Luminosité du fond',
      darkOverlay: 'Voile sombre',
      resetDefaults: 'Réinitialiser par défaut',
      uploadError: 'Impossible de charger cette image. Choisissez un fichier image valide.',
      storageError: 'Image trop volumineuse pour être sauvegardée localement.',
    },
  },
  ar: {
    appName: 'سكون',
    modes: {
      focus: 'تركيز',
      shortBreak: 'استراحة قصيرة',
      longBreak: 'استراحة طويلة',
    },
    controls: {
      start: 'ابدأ',
      pause: 'إيقاف مؤقت',
      resume: 'استئناف',
      reset: 'إعادة ضبط',
      sessionComplete: 'اكتملت الجلسة',
    },
    settings: {
      openLabel: 'فتح الإعدادات',
      closeLabel: 'إغلاق الإعدادات',
      title: 'الإعدادات',
      languageLabel: 'اللغة',
      languages: {
        en: 'English',
        fr: 'Français',
        ar: 'العربية',
      },
      alarmSection: 'التنبيه الصوتي',
      alarmToggle: 'صوت المنبه',
      alarmPreview: 'معاينة الصوت',
      alarmPlaying: 'جاري التشغيل...',
      ambientSection: 'الأصوات المحيطة',
      ambientAllCategories: 'الكل',
      ambientMasterVolume: 'الصوت الرئيسي',
      ambientMute: 'كتم الصوت',
      ambientUnmute: 'إلغاء الكتم',
      ambientLoop: 'تكرار',
      ambientPlay: 'تشغيل',
      ambientPause: 'إيقاف مؤقت',
      ambientResume: 'استئناف',
      ambientStop: 'إيقاف',
      ambientRemove: 'إزالة من المزيج',
      ambientNoSound: 'اختر حتى صوتين للمزج بينهما',
      ambientNowPlaying: 'قيد التشغيل',
      ambientReady: 'متوقف مؤقتاً',
      ambientMixHint: 'حتى صوتين في نفس الوقت',
      ambientVolume: 'مستوى الصوت',
      ambientLoading: 'جاري التحميل...',
      ambientError: 'تعذر تشغيل هذا الصوت. يرجى المحاولة مرة أخرى.',
      ambientCategories: {
        rain: 'مطر',
        fireplace: 'مدفأة',
        wind: 'رياح',
        piano: 'بيانو',
        nature: 'طبيعة',
        noise: 'ضوضاء',
        storm: 'عاصفة',
        cafe: 'مقهى',
      },
      ambientSounds: {
        'gentle-rain': 'مطر خفيف',
        'steady-rainfall': 'هطول مطر منتظم',
        'heavy-rain': 'مطر غزير',
        'crackling-fireplace': 'طقطقة المدفأة',
        'burning-wood': 'خشب مشتعل',
        'gentle-breeze': 'نسيم لطيف',
        'strong-wind': 'رياح قوية',
        'soft-relaxing-piano': 'بيانو هادئ ومريح',
        'minimal-ambient-piano': 'بيانو محيطي بسيط',
        'forest-ambience': 'أجواء الغابة',
        'birds-singing': 'تغريد الطيور',
        'ocean-waves': 'أمواج المحيط',
        'white-noise': 'ضوضاء بيضاء',
        'brown-noise': 'ضوضاء بنية',
        'pink-noise': 'ضوضاء وردية',
        thunderstorm: 'عاصفة رعدية',
        'rain-and-thunder': 'مطر ورعد',
        'quiet-cafe': 'أجواء مقهى هادئ',
      },
      backgroundSection: 'الخلفية',
      backgrounds: {
        'pure-black': 'أسود خالص',
        'dark-charcoal': 'رمادي فحمي',
        'midnight-blue': 'أزرق ليلي',
        'deep-forest': 'غابة عميقة',
        'mountain-night': 'ليل الجبال',
        'rainy-atmosphere': 'أجواء ممطرة',
        custom: 'صورة مخصصة',
      },
      uploadCustom: 'رفع صورة مخصصة',
      replaceCustom: 'تغيير الصورة',
      removeCustom: 'إزالة الصورة المخصصة',
      brightness: 'سطوع الخلفية',
      darkOverlay: 'طبقة تعتيم داكنة',
      resetDefaults: 'استعادة الإعدادات الافتراضية',
      uploadError: 'تعذر تحميل هذه الصورة. يرجى اختيار ملف صورة صالح.',
      storageError: 'حجم الصورة كبير جداً للحفظ محلياً، تم تطبيقها لهذه الجلسة فقط.',
    },
  },
};

export function isRtlLanguage(language: Language): boolean {
  return language === 'ar';
}
