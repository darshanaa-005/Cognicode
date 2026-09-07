import en from '../data/language/en';
import hi from '../data/language/hi';
import as from '../data/language/as';

const translations = {
  en,
  hi,
  as
};

export function t(language, key) {
  return translations[language]?.[key] || translations.en[key] || key;
}

export default translations;