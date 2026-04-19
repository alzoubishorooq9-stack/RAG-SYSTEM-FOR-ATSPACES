import { Language } from '../types';

const ARABIC_REGEX = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g;

export function detectLanguage(text: string): Language {
  const stripped = text.replace(/\s/g, '');
  if (stripped.length === 0) return Language.EN;

  const arabicMatches = stripped.match(ARABIC_REGEX);
  const arabicRatio = (arabicMatches?.length || 0) / stripped.length;

  return arabicRatio > 0.3 ? Language.AR : Language.EN;
}
