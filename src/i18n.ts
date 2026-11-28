import type { BackgroundId, Language } from './types';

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
