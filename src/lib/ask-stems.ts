import type { Locale } from '../i18n/config';

/**
 * Word stems that tell the server which pages to suggest as "read more" for a question written
 * in another language. The page is chosen from the question, never by the model. English stems
 * live in ask.ts. A stem matches inside a longer word, which suits languages that add endings.
 * In Amharic a plural or an ending can change the last letter, so those stems stop one letter early.
 */
export interface Stems {
  credentials: RegExp;
  experience: RegExp;
  services: RegExp;
  hire: RegExp;
  about: RegExp;
}

export const STEMS: Partial<Record<Locale, Stems>> = {
  ar: {
    credentials: /شهاد|دور[ةات]|اعتماد|امتحان|اختبار|ceh/i,
    experience: /خبر|وظيف|تدريب|مسيرة|عمل[ت ]/,
    services: /خدم|مستقل|عقد/,
    hire: /متاح|توفر|توفّر|سعر|أسعار|تكلف|تواصل|ساعات|توظيف|استئجار/,
    about: /دراس|جامع|تعليم|لغ|يتحدث|نبذة|من هو|خلفي|يسكن|مقيم/,
  },
  tr: {
    credentials: /sertifika|kurs|belge|sınav|rozet|yeterlilik/i,
    experience: /deneyim|tecrübe|çalış|staj|kariyer|geçmiş|rol/i,
    services: /hizmet|sunuyor|serbest|freelance|sözleşme|saatlik/i,
    hire: /müsait|uygun|ücret|fiyat|maliyet|iletişim|başla|kapasite|saat|işe al/i,
    about: /okul|üniversite|eğitim|derece|dil|konuş|hakkında|kimdir|nerede/i,
  },
  am: {
    credentials: /ሰርተፍኬ|ምስክር|ኮርስ|ፈተና|ማስረጃ/,
    experience: /ልምድ|ልምዱ|ልምዴ|ሥራ|ስራ|ተቀጠረ|ልምምድ|ሙያ/,
    services: /አገልግሎ|ፍሪላንስ|ኮንትራ|ውል/,
    hire: /ዝግጁ|ክፍያ|ዋጋ|ተመን|ለመገናኘት|ያግኙ|ሰዓት|መቅጠር|ተገኝ/,
    about: /ትምህር|ዩኒቨርሲቲ|ቋንቋ|ይናገር|ስለ|ማን|ዳራ|የት/,
  },
  om: {
    credentials: /ragaa|sertifikeet|koorsii|qormaata/i,
    experience: /muuxannoo|hojii|leenjii|hojjete|gahee/i,
    services: /tajaajila|walabaa|kontiraata|sa.aatii/i,
    hire: /argam|gatii|kaffaltii|quunnam|qunnam|jalqab|qacaru|qaxxaamur|beellama/i,
    about: /barnoot|yuunivarsiitii|afaan|dubbat|waa.ee|eenyu|duubbee|jiraat/i,
  },
};
