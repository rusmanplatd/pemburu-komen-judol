import { Language } from "../store/languageStore";
import { en } from "./translation/en";
import { id } from "./translation/id";
import { TranslationKey } from "./translation/translationkey";

type Translations = {
  [key in Language]: {
    [key in TranslationKey]: string;
  };
};

export const translations: Translations = {
  en: en,
  id: id,
};

export const useTranslation = (language: Language) => {
  return {
    t: (key: TranslationKey) => translations[language][key],
  };
}; 