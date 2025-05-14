import { useLanguageStore } from "../../store/languageStore";
import { useTranslation } from "../../lib/translations";
import { ReactNode, useState } from "react";
import { Code } from "../ui/code";

// Section component with toggle functionality
interface SectionProps {
  title: string;
  children: ReactNode;
}

function Section({ title, children }: SectionProps) {
  const [isOpen, setIsOpen] = useState(true);
  
  return (
    <section className="mb-8 border border-border rounded-lg overflow-hidden">
      <button
        className="flex justify-between items-center w-full p-4 text-left font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 bg-card/50"
        onClick={() => setIsOpen(!isOpen)}
      >
        <h2 className="text-2xl font-semibold">{title}</h2>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className={`h-5 w-5 transition-transform ${isOpen ? 'transform rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      <div 
        className={`overflow-hidden transition-all duration-300 ${isOpen ? 'max-h-[10000px]' : 'max-h-0'}`}
      >
        <div className="p-4 prose prose-sm dark:prose-invert max-w-none">
          {children}
        </div>
      </div>
    </section>
  );
}

export function TranslationsDoc() {
  const { language } = useLanguageStore();
  const { t } = useTranslation(language);

  return (
    <div className="prose prose-sm md:prose-base lg:prose-lg max-w-none dark:prose-invert">
      <h1 className="text-4xl font-bold tracking-tight mb-8 text-center bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
        {t('translations')}
      </h1>
      
      <div className="bg-card rounded-xl p-6 shadow-md mb-8">
        <p className="lead text-lg">
          {t('translationsDocIntro')}
        </p>
      </div>

      <Section title={t('translationsDocOverviewTitle')}>
        <p>
          {t('translationsDocOverviewP1')}
        </p>
        
        <ul className="list-disc pl-5 space-y-1">
          <li><strong>{t('translationsDocOverviewP2')}</strong></li>
          <li><strong>{t('translationsDocOverviewP2LangId')}</strong></li>
        </ul>
        
        <p>
          {t('translationsDocOverviewP3')}
        </p>
      </Section>

      <Section title={t('translationsDocHowToUseTitle')}>
        <p>
          {t('translationsDocHowToUseP1')}
        </p>
        
        <ol className="list-decimal pl-5 space-y-2">
          <li>Import the language store and translation hook</li>
          <li>Access the current language from the store</li>
          <li>Use the translation function to get text in the correct language</li>
        </ol>
        
        <div className="my-4">
          <Code>
{`import { useLanguageStore } from "../store/languageStore";
import { useTranslation } from "../lib/translations";

function MyComponent() {
  const { language } = useLanguageStore();
  const { t } = useTranslation(language);
  
  return (
    <div>
      <h1>{t('dashboard')}</h1>
      <p>{t('loadingDashboard')}</p>
    </div>
  );
}`}
          </Code>
        </div>
        
        <p>
          {t('translationsDocHowToUseP2')}
        </p>
      </Section>

      <Section title={t('translationsDocLanguageSwitcherTitle')}>
        <p>
          {t('translationsDocLanguageSwitcherP1')}
        </p>
        
        <div className="my-4">
          <Code>
{`import { Button } from './button';
import { useLanguageStore } from '../../store/languageStore';
import { Globe } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './dropdown-menu';

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguageStore();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="w-9 px-0">
          <Globe className="h-5 w-5" />
          <span className="sr-only">Toggle language</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem 
          onClick={() => setLanguage('en')}
          className={language === 'en' ? 'bg-muted' : ''}
        >
          English
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={() => setLanguage('id')}
          className={language === 'id' ? 'bg-muted' : ''}
        >
          Bahasa Indonesia
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}`}
          </Code>
        </div>
        
        <p>
          {t('translationsDocLanguageSwitcherP2')}
        </p>
      </Section>

      <Section title={t('translationsDocStructureTitle')}>
        <p>
          {t('translationsDocStructureP1')}
        </p>
        
        <ul className="list-disc pl-5 space-y-1">
          <li><strong>TranslationKey</strong>: A TypeScript union type defining all available translation keys</li>
          <li><strong>Translations</strong>: An object containing translations for all supported languages</li>
          <li><strong>useTranslation</strong>: A hook that returns the translation function</li>
        </ul>
        
        <p>
          {t('translationsDocStructureP2')}
        </p>
      </Section>

      <Section title={t('translationsDocAddNewTitle')}>
        <p>
          {t('translationsDocAddNewP1')}
        </p>
        
        <ol className="list-decimal pl-5 space-y-2">
          <li>Add the new key to the <code>TranslationKey</code> type in <code>translations.ts</code></li>
          <li>Add the translation text for each supported language in the translations object</li>
        </ol>
        
        <div className="my-4">
          <Code>
{`// 1. Add to TranslationKey type
type TranslationKey = 
  | 'existingKey1'
  | 'existingKey2'
  | 'newTranslationKey';  // Add your new key here

// 2. Add translations for each language
const translations: Translations = {
  en: {
    // ... existing translations
    newTranslationKey: 'English translation text',
  },
  id: {
    // ... existing translations
    newTranslationKey: 'Teks terjemahan Bahasa Indonesia',
  }
};`}
          </Code>
        </div>
      </Section>

      <Section title={t('translationsDocAddNewLangTitle')}>
        <p>
          {t('translationsDocAddNewLangP1')}
        </p>
        
        <ol className="list-decimal pl-5 space-y-2">
          <li>Update the <code>Language</code> type in <code>languageStore.ts</code></li>
          <li>Add a new entry in the translations object for all translation keys</li>
          <li>Add the language option to the <code>LanguageSwitcher</code> component</li>
        </ol>
        
        <div className="my-4">
          <Code>
{`// In languageStore.ts
export type Language = 'en' | 'id' | 'es';  // Add 'es' for Spanish

// In translations.ts
const translations: Translations = {
  en: { /* English translations */ },
  id: { /* Indonesian translations */ },
  es: { /* Spanish translations */ }  // Add all keys with Spanish translations
};

// Update LanguageSwitcher component to include the new language option`}
          </Code>
        </div>
      </Section>
      
      <div className="bg-card/50 rounded-xl p-6 shadow-sm border border-border mt-8">
        <h3 className="text-xl font-semibold mb-4">{t('translationsDocContributeTitle')}</h3>
        <p>
          {t('translationsDocContributeP1')}{' '}
          <a href="https://github.com/rusman-plat-d/pemburu-komen-judol" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700 transition-colors">
            {t('translationsDocContributeLinkText')}
          </a>.
        </p>
      </div>
    </div>
  );
}

export default TranslationsDoc; 