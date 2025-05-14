import { useLanguageStore } from "../../store/languageStore";
import { useTranslation } from "../../lib/translations";

export function LicensesDoc() {
  const { language } = useLanguageStore();
  const { t } = useTranslation(language);

  return (
    <div className="prose prose-sm md:prose-base lg:prose-lg dark:prose-invert mx-auto">
      <h1 className="text-4xl font-bold tracking-tight mb-6 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
        {t('licenses')}
      </h1>
      
      <div className="bg-card rounded-xl p-6 shadow-md mb-8">
        <p className="lead text-lg">
          {t('licensesIntro')}
        </p>
      </div>

      <section id="licenses">
        <h2 className="text-2xl font-semibold mb-4 border-b pb-2">{t('openSourceLicenses')}</h2>
        
        <div className="space-y-8">
          <div className="bg-card/50 rounded-lg p-6 border border-border">
            <h3 className="text-xl font-semibold mb-2">{t('frontendDependencies')}</h3>
            <ul className="space-y-4">
              <li>
                <h4 className="font-medium">{t('reactLicense')}</h4>
                <p className="text-sm text-muted-foreground">{t('reactLicenseType')}</p>
                <p className="text-sm">{t('reactDescription')}</p>
              </li>
              <li>
                <h4 className="font-medium">{t('tailwindCssLicense')}</h4>
                <p className="text-sm text-muted-foreground">{t('tailwindCssLicenseType')}</p>
                <p className="text-sm">{t('tailwindCssDescription')}</p>
              </li>
              <li>
                <h4 className="font-medium">{t('shadcnUiLicense')}</h4>
                <p className="text-sm text-muted-foreground">{t('shadcnUiLicenseType')}</p>
                <p className="text-sm">{t('shadcnUiDescription')}</p>
              </li>
              <li>
                <h4 className="font-medium">{t('lucideReactLicense')}</h4>
                <p className="text-sm text-muted-foreground">{t('lucideReactLicenseType')}</p>
                <p className="text-sm">{t('lucideReactDescription')}</p>
              </li>
            </ul>
          </div>
          
          <div className="bg-card/50 rounded-lg p-6 border border-border">
            <h3 className="text-xl font-semibold mb-2">{t('backendDependencies')}</h3>
            <ul className="space-y-4">
              <li>
                <h4 className="font-medium">{t('goLicense')}</h4>
                <p className="text-sm text-muted-foreground">{t('goLicenseType')}</p>
                <p className="text-sm">{t('goDescription')}</p>
              </li>
              <li>
                <h4 className="font-medium">{t('ginLicense')}</h4>
                <p className="text-sm text-muted-foreground">{t('ginLicenseType')}</p>
                <p className="text-sm">{t('ginDescription')}</p>
              </li>
              <li>
                <h4 className="font-medium">{t('gormLicense')}</h4>
                <p className="text-sm text-muted-foreground">{t('gormLicenseType')}</p>
                <p className="text-sm">{t('gormDescription')}</p>
              </li>
            </ul>
          </div>
          
          <div className="bg-card/50 rounded-lg p-6 border border-border">
            <h3 className="text-xl font-semibold mb-2">{t('licenseInformation')}</h3>
            <p className="mb-4">
              {t('licenseInfoDetail')}
            </p>
            <p>
              {t('projectLicenseInfo')}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default LicensesDoc; 