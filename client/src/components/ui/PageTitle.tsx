import { useEffect } from 'react';
import { useLanguageStore } from '../../store/languageStore';
import { useTranslation } from '../../lib/translations';
import { TranslationKey } from '@/lib/translation/translationkey';

interface PageTitleProps {
  title: string;
  baseTitle?: string;
}

export function PageTitle({ title, baseTitle = 'Pemburu Komen Judol' }: PageTitleProps) {
  const { language } = useLanguageStore();
  const { t } = useTranslation(language);

  useEffect(() => {
    const translatedTitle = t(title as TranslationKey);
    document.title = translatedTitle ? `${translatedTitle} | ${baseTitle}` : `${title} | ${baseTitle}`;

    return () => {
      document.title = baseTitle;
    };
  }, [title, baseTitle, t]);

  return null;
}
