import { Link } from "react-router-dom";
import { useLanguageStore } from "../../store/languageStore";
import { useTranslation } from "../../lib/translations";

export function IndexDoc() {
  const { language } = useLanguageStore();
  const { t } = useTranslation(language);

  return (
    <div className="prose prose-sm md:prose-base lg:prose-lg max-w-none dark:prose-invert">
      <h1 className="text-4xl font-bold tracking-tight mb-8 text-center bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">{t('indexDocTitle')}</h1>

      <div className="bg-card rounded-xl p-6 shadow-md mb-8">
        <p className="lead text-lg">{t('indexDocLead')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-card/50 rounded-xl p-6 shadow-sm border border-border">
          <h2 className="text-2xl font-semibold mb-4 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            {t('indexDocGettingStartedTitle')}
          </h2>
          <ul className="space-y-2">
            <li className="flex items-start">
              <span className="text-blue-500 mr-2">•</span>
              <Link to="/docs/installation-guide" className="text-blue-500 hover:text-blue-700 transition-colors">{t('indexDocInstallationGuideLink')}</Link>
            </li>
            <li className="flex items-start">
              <span className="text-blue-500 mr-2">•</span>
              <Link to="/docs/build-from-source" className="text-blue-500 hover:text-blue-700 transition-colors">{t('indexDocBuildingFromSourceLink')}</Link>
            </li>
            <li className="flex items-start">
              <span className="text-blue-500 mr-2">•</span>
              <Link to="/docs/dependencies-setup" className="text-blue-500 hover:text-blue-700 transition-colors">{t('indexDocDependenciesSetupLink')}</Link>
            </li>
            <li className="flex items-start">
              <span className="text-blue-500 mr-2">•</span>
              <Link to="/docs/user-guide" className="text-blue-500 hover:text-blue-700 transition-colors">{t('indexDocUserGuideLink')}</Link>
            </li>
          </ul>
        </div>

        <div className="bg-card/50 rounded-xl p-6 shadow-sm border border-border">
          <h2 className="text-2xl font-semibold mb-4 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            {t('indexDocConfigurationTitle')}
          </h2>
          <ul className="space-y-2">
            <li className="flex items-start">
              <span className="text-green-500 mr-2">•</span>
              <Link to="/docs/dependencies-setup#google-oauth-setup" className="text-blue-500 hover:text-blue-700 transition-colors">{t('indexDocGoogleOAuthSetupLink')}</Link>
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2">•</span>
              <Link to="/docs/dependencies-setup#postgresql-database-setup" className="text-blue-500 hover:text-blue-700 transition-colors">{t('indexDocPostgresqlSetupLink')}</Link>
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2">•</span>
              <Link to="/docs/dependencies-setup#supabase-setup" className="text-blue-500 hover:text-blue-700 transition-colors">{t('indexDocSupabaseSetupLink')}</Link>
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2">•</span>
              <Link to="/docs/dependencies-setup#environment-configuration" className="text-blue-500 hover:text-blue-700 transition-colors">{t('indexDocEnvVariablesLink')}</Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-card/50 rounded-xl p-6 shadow-sm border border-border">
          <h2 className="text-2xl font-semibold mb-4 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
            {t('indexDocUserDocumentationTitle')}
          </h2>
          <ul className="space-y-2">
            <li className="flex items-start">
              <span className="text-purple-500 mr-2">•</span>
              <Link to="/docs/user-guide#getting-started" className="text-blue-500 hover:text-blue-700 transition-colors">{t('indexDocUserDocGettingStartedLink')}</Link>
            </li>
            <li className="flex items-start">
              <span className="text-purple-500 mr-2">•</span>
              <Link to="/docs/user-guide#video-management" className="text-blue-500 hover:text-blue-700 transition-colors">{t('indexDocVideoManagementLink')}</Link>
            </li>
            <li className="flex items-start">
              <span className="text-purple-500 mr-2">•</span>
              <Link to="/docs/user-guide#comment-management" className="text-blue-500 hover:text-blue-700 transition-colors">{t('indexDocCommentManagementLink')}</Link>
            </li>
            <li className="flex items-start">
              <span className="text-purple-500 mr-2">•</span>
              <Link to="/docs/user-guide#spam-detection" className="text-blue-500 hover:text-blue-700 transition-colors">{t('indexDocSpamDetectionLink')}</Link>
            </li>
            <li className="flex items-start">
              <span className="text-purple-500 mr-2">•</span>
              <Link to="/docs/user-guide#blacklist-management" className="text-blue-500 hover:text-blue-700 transition-colors">{t('indexDocBlacklistManagementLink')}</Link>
            </li>
          </ul>
        </div>

        <div className="bg-card/50 rounded-xl p-6 shadow-sm border border-border">
          <h2 className="text-2xl font-semibold mb-4 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
            </svg>
            {t('indexDocTechnicalDocumentationTitle')}
          </h2>
          <ul className="space-y-2">
            <li className="flex items-start">
              <span className="text-amber-500 mr-2">•</span>
              <Link to="/docs/technical-documentation#system-architecture" className="text-blue-500 hover:text-blue-700 transition-colors">{t('indexDocSysArchLink')}</Link>
            </li>
            <li className="flex items-start">
              <span className="text-amber-500 mr-2">•</span>
              <Link to="/docs/technical-documentation#api-reference" className="text-blue-500 hover:text-blue-700 transition-colors">{t('indexDocApiRefLink')}</Link>
            </li>
            <li className="flex items-start">
              <span className="text-amber-500 mr-2">•</span>
              <Link to="/docs/technical-documentation#database-schema" className="text-blue-500 hover:text-blue-700 transition-colors">{t('indexDocDbSchemaLink')}</Link>
            </li>
            <li className="flex items-start">
              <span className="text-amber-500 mr-2">•</span>
              <Link to="/docs/technical-documentation#spam-detection-algorithms" className="text-blue-500 hover:text-blue-700 transition-colors">{t('indexDocSpamAlgoLink')}</Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="bg-card/50 rounded-xl p-6 shadow-sm border border-border mb-8">
        <h2 className="text-2xl font-semibold mb-4 flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {t('indexDocSupportTitle')}
        </h2>
        <ul className="space-y-2">
          <li className="flex items-start">
            <span className="text-red-500 mr-2">•</span>
            <Link to="/docs/faq" className="text-blue-500 hover:text-blue-700 transition-colors">{t('indexDocFaqLink')}</Link>
          </li>
          <li className="flex items-start">
            <span className="text-red-500 mr-2">•</span>
            <Link to="/docs/user-guide#troubleshooting" className="text-blue-500 hover:text-blue-700 transition-colors">{t('indexDocTroubleshootingLink')}</Link>
          </li>
          <li className="flex items-start">
            <span className="text-red-500 mr-2">•</span>
            <Link to="/docs/translations" className="text-blue-500 hover:text-blue-700 transition-colors">{t('indexDocTranslationsLink')}</Link>
          </li>
        </ul>
      </div>

      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-6 shadow-md mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-center">{t('indexDocQuickStartTitle')}</h2>
        <p className="mb-4">{t('indexDocQuickStartLead')}</p>
        <ol className="list-decimal list-inside space-y-2 pl-4">
          <li className="mb-2">
            {t('indexDocQuickStartInstallTextPreLink')}
            <Link to="/docs/installation-guide" className="text-blue-500 hover:text-blue-700 transition-colors font-medium">{t('indexDocInstallationGuideLink')}</Link>
            {t('indexDocQuickStartInstallTextPostLink')}
          </li>
          <li className="mb-2">
            {t('indexDocQuickStartOAuthTextPreLink')}
            <Link to="/docs/dependencies-setup#google-oauth-setup" className="text-blue-500 hover:text-blue-700 transition-colors font-medium">{t('indexDocGoogleOAuthSetupLink')}</Link>
            {t('indexDocQuickStartOAuthTextPostLink')}
          </li>
          <li className="mb-2">
            {t('indexDocQuickStartDbTextPreLink')}
            <Link to="/docs/dependencies-setup#postgresql-database-setup" className="text-blue-500 hover:text-blue-700 transition-colors font-medium">{t('indexDocPostgresqlSetupLink')}</Link>
            {t('indexDocQuickStartDbTextPostLink')}
          </li>
          <li className="mb-2">
            {t('indexDocQuickStartUserGuideTextPreLink')}
            <Link to="/docs/user-guide" className="text-blue-500 hover:text-blue-700 transition-colors font-medium">{t('indexDocUserGuideLink')}</Link>
            {t('indexDocQuickStartUserGuideTextPostLink')}
          </li>
          <li>
            {t('indexDocQuickStartFaqTextPreLink')}
            <Link to="/docs/faq" className="text-blue-500 hover:text-blue-700 transition-colors font-medium">{t('indexDocFaqLink')}</Link>
            {t('indexDocQuickStartFaqTextPostLink')}
          </li>
        </ol>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-card/50 rounded-xl p-6 shadow-sm border border-border">
          <h2 className="text-2xl font-semibold mb-4 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
            </svg>
            {t('indexDocForDevelopersTitle')}
          </h2>
          <p className="mb-4">{t('indexDocForDevelopersLead')}</p>
          <ul className="space-y-2">
            <li className="flex items-start">
              <span className="text-indigo-500 mr-2">•</span>
              <Link to="/docs/technical-documentation" className="text-blue-500 hover:text-blue-700 transition-colors">{t('indexDocDevTechDocLink')}</Link>
            </li>
            <li className="flex items-start">
              <span className="text-indigo-500 mr-2">•</span>
              <Link to="/docs/build-from-source" className="text-blue-500 hover:text-blue-700 transition-colors">{t('indexDocDevBuildFromSourceLink')}</Link>
            </li>
            <li className="flex items-start">
              <span className="text-indigo-500 mr-2">•</span>
              <a href="https://github.com/rusman-plat-d/pemburu-komen-judol" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700 transition-colors">{t('indexDocDevGitHubRepoLink')}</a>
            </li>
          </ul>
        </div>

        <div className="bg-card/50 rounded-xl p-6 shadow-sm border border-border">
          <h2 className="text-2xl font-semibold mb-4 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-teal-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
            </svg>
            {t('indexDocCommunityResourcesTitle')}
          </h2>
          <ul className="space-y-2">
            <li className="flex items-start">
              <span className="text-teal-500 mr-2">•</span>
              <a href="https://github.com/rusman-plat-d/pemburu-komen-judol/releases" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700 transition-colors">{t('indexDocReleaseNotesLink')}</a>
            </li>
            <li className="flex items-start">
              <span className="text-teal-500 mr-2">•</span>
              <a href="https://github.com/rusman-plat-d/pemburu-komen-judol/issues" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700 transition-colors">{t('indexDocGitHubIssuesLink')}</a>
            </li>
            <li className="flex items-start">
              <span className="text-teal-500 mr-2">•</span>
              <a href="mailto:hwalyonglance@gmail.com" className="text-blue-500 hover:text-blue-700 transition-colors">{t('indexDocContactSupportLink')}</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border pt-6 text-center text-sm text-muted-foreground">
        <p>
          {t('indexDocFooterTextPreLink')}
          <a href="https://github.com/rusman-plat-d/pemburu-komen-judol/blob/main/LICENSE" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700 transition-colors">{t('indexDocLicenseLink')}</a>
          {t('indexDocFooterTextPostLink')}
        </p>
      </div>
    </div>
  );
}

export default IndexDoc;
