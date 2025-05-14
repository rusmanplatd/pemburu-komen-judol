import { Link } from "react-router-dom";
import { useState, ReactNode } from "react";
import { useLanguageStore } from "../../store/languageStore";
import { useTranslation } from "../../lib/translations";

// FAQ item component with toggle functionality
interface FaqItemProps {
  question: string;
  children: ReactNode;
}

function FaqItem({ question, children }: FaqItemProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-border last:border-0">
      <button
        className="flex justify-between items-center w-full py-4 text-left font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="text-lg">{question}</span>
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
        className={`overflow-hidden transition-all duration-300 ${isOpen ? 'max-h-[1000px] pb-4' : 'max-h-0'}`}
      >
        <div className="prose prose-sm dark:prose-invert">
          {children}
        </div>
      </div>
    </div>
  );
}

export function FaqDoc() {
  const { language } = useLanguageStore();
  const { t } = useTranslation(language);

  return (
    <div className="prose prose-sm md:prose-base lg:prose-lg max-w-none dark:prose-invert">
      <h1 className="text-4xl font-bold tracking-tight mb-8 text-center bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">{t('faqTitle')}</h1>

      <div className="bg-card rounded-xl p-6 shadow-md mb-8">
        <p className="lead text-lg">
          {t('faqIntroPart1')}
          <Link to="/docs/user-guide" className="text-blue-500 hover:text-blue-700 transition-colors">{t('userGuideText')}</Link>
          {t('faqIntroPart2')}
          <a href="https://github.com/rusman-plat-d/pemburu-komen-judol/issues" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700 transition-colors">{t('submitAnIssueText')}</a>
          {t('faqIntroPart3')}
        </p>
      </div>

      <div className="space-y-8">
        <div className="bg-card/50 rounded-xl p-6 shadow-sm border border-border">
          <h2 className="text-2xl font-semibold mb-4 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {t('generalQuestions')}
          </h2>

          <div className="divide-y divide-border">
            <FaqItem question={t('whatIsPlatformQ')}>
              <p>{t('whatIsPlatformA')}</p>
            </FaqItem>

            <FaqItem question={t('isOfficialToolQ')}>
              <p>{t('isOfficialToolA')}</p>
            </FaqItem>

            <FaqItem question={t('whatFeaturesQ')}>
              <p>{t('whatFeaturesA')}</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>{t('videoShortsManagement')}</li>
                <li>{t('channelAnalyticsMetrics')}</li>
                <li>{t('commentModerationManagement')}</li>
                <li>{t('advancedSpamDetection')}</li>
                <li>{t('blacklistSpamFiltering')}</li>
                <li>{t('bulkCommentModerationTools')}</li>
                <li>{t('interactiveDashboardStats')}</li>
              </ul>
            </FaqItem>

            <FaqItem question={t('isPlatformFreeQ')}>
              <p>{t('isPlatformFreeA')}</p>
            </FaqItem>

            <FaqItem question={t('supportedBrowsersQ')}>
              <p>{t('supportedBrowsersA')}</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>{t('chromeBrowser')}</li>
                <li>{t('firefoxBrowser')}</li>
                <li>{t('edgeBrowser')}</li>
                <li>{t('safariBrowser')}</li>
                <li>{t('operaBrowser')}</li>
              </ul>
              <p>{t('bestExperienceRecco')}</p>
            </FaqItem>
          </div>
        </div>

        <div className="bg-card/50 rounded-xl p-6 shadow-sm border border-border">
          <h2 className="text-2xl font-semibold mb-4 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {t('accountAuthentication')}
          </h2>

          <div className="divide-y divide-border">
            <FaqItem question={t('howToSignUpQ')}>
              <p>{t('howToSignUpA')}</p>
            </FaqItem>

            <FaqItem question={t('whatPermissionsQ')}>
              <p>{t('whatPermissionsA')}</p>
              <ul className="list-disc pl-5 space-y-1">
                <li><code className="bg-muted px-1 py-0.5 rounded text-sm">https://www.googleapis.com/auth/youtube.readonly</code> - {t('readYoutubeDataPermission')}</li>
                <li><code className="bg-muted px-1 py-0.5 rounded text-sm">https://www.googleapis.com/auth/youtube.force-ssl</code> - {t('performActionsPermission')}</li>
              </ul>
            </FaqItem>

            <FaqItem question={t('multipleChannelsQ')}>
              <p>{t('multipleChannelsA')}</p>
            </FaqItem>

            <FaqItem question={t('howSecureDataQ')}>
              <p>{t('howSecureDataA')}</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>{t('oauthSecureAuth')}</li>
                <li>{t('jwtProperExpiration')}</li>
                <li>{t('httpsEncryption')}</li>
                <li>{t('secureTokenStorage')}</li>
                <li>{t('noGooglePasswordStorage')}</li>
              </ul>
            </FaqItem>

            <FaqItem question={t('canRevokeAccessQ')}>
              <p id="where-can-i-get-help-if-i-have-issues">{t('canRevokeAccessA')}</p>
              <ol className="list-decimal pl-5 space-y-1">
                <li>{t('goToYour')}<a href="https://myaccount.google.com/" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700 transition-colors">{t('googleAccountText')}</a></li>
                <li>{t('navigateToSecurity')}</li>
                <li>{t('findAndRemoveAccess')}</li>
              </ol>
            </FaqItem>
          </div>
        </div>

        <div className="bg-card/50 rounded-xl p-6 shadow-sm border border-border">
          <h2 className="text-2xl font-semibold mb-4 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            {t('installationSetup')}
          </h2>

          <div className="divide-y divide-border">
            <FaqItem question={t('systemRequirementsQ')}>
              <p>{t('systemRequirementsA')}</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>{t('serverRequirements')}</li>
                <li>{t('clientRequirements')}</li>
                <li>{t('internetRequirement')}</li>
              </ul>
            </FaqItem>

            <FaqItem question={t('howToSetupGoogleOAuthQ')}>
              <p>{t('howToSetupGoogleOAuthAPart1')}<Link to="/docs/dependencies-setup#google-oauth-setup" className="text-blue-500 hover:text-blue-700 transition-colors">{t('dependenciesSetupGuideText')}</Link>{t('howToSetupGoogleOAuthAPart2')}</p>
            </FaqItem>

            <FaqItem question="How do I download and run the binary files instead of building from source?">
              <p>You can download pre-built binary files from our GitHub releases page instead of building the application from source:</p>
              <ol className="list-decimal pl-5 space-y-1">
                <li>Visit the <a href="https://github.com/rusman-plat-d/pemburu-komen-judol/releases" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700 transition-colors">GitHub Releases</a> page</li>
                <li>Download the appropriate binary for your operating system:
                  <ul className="list-disc pl-5 mt-1 mb-1">
                    <li>Windows: Download the <code className="bg-muted px-1 py-0.5 rounded text-sm">pemburu-komen-judol-app-v*-*-*.*-windows-amd64.exe</code> file</li>
                    <li>Linux: Download the <code className="bg-muted px-1 py-0.5 rounded text-sm">pemburu-komen-judol-app-v*-*-*.*-linux-amd64.tar.gz</code> file</li>
                    <li>macOS: Download the <code className="bg-muted px-1 py-0.5 rounded text-sm">pemburu-komen-judol-app-v*-*-*.*-darwin-amd64.tar.gz</code> file</li>
                  </ul>
                </li>
                <li>Extract the downloaded archive to a directory of your choice</li>
                <li>Configure the application:
                  <ul className="list-disc pl-5 mt-1 mb-1">
                    <li>Create a <code className="bg-muted px-1 py-0.5 rounded text-sm">.env</code> file in the same directory as the extracted binary</li>
                    <li>Add your configuration settings (database credentials, Google OAuth credentials, etc.)</li>
                  </ul>
                </li>
                <li>Run the application:
                  <ul className="list-disc pl-5 mt-1 mb-1">
                    <li>Windows: Double-click the <code className="bg-muted px-1 py-0.5 rounded text-sm">pemburu-komen-judol-app-v*-*-*.*-amd64.exe</code> file or run it from Command Prompt</li>
                    <li>Linux: Open Terminal, navigate to the directory, and run <code className="bg-muted px-1 py-0.5 rounded text-sm">./pemburu-komen-judol-app-v*-*-*.*-linux-amd64</code> (you might need to run <code className="bg-muted px-1 py-0.5 rounded text-sm">chmod +x pemburu-komen-judol-app-v*-*-*.*-linux-amd64</code> first to make it executable)</li>
                    <li>macOS: Open Terminal, navigate to the directory, and run <code className="bg-muted px-1 py-0.5 rounded text-sm">./pemburu-komen-judol-app-v*-*-*.*-darwin-amd64</code> (you might need to run <code className="bg-muted px-1 py-0.5 rounded text-sm">chmod +x pemburu-komen-judol-app-v*-*-*.*-darwin-amd64</code> first to make it executable)</li>
                  </ul>
                </li>
              </ol>
              <p>Using pre-built binaries is the easiest way to get started, as it doesn't require setting up a development environment or compiling the code.</p>
            </FaqItem>

            <FaqItem question={t('canUseCloudDbQ')}>
              <p>{t('canUseCloudDbA')}</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>{t('supabaseDb')}</li>
                <li>{t('amazonRdsDb')}</li>
                <li>{t('googleCloudSqlDb')}</li>
                <li>{t('azurePostgresDb')}</li>
              </ul>
              <p>{t('setupSupabaseAPart1')}<Link to="/docs/dependencies-setup#supabase-setup" className="text-blue-500 hover:text-blue-700 transition-colors">{t('dependenciesSetupGuideText')}</Link>{t('setupSupabaseAPart2')}</p>
            </FaqItem>

            <FaqItem question={t('howToUpdateQ')}>
              <p>{t('updateFromSource')}</p>
              <pre className="bg-muted p-3 rounded-md text-sm overflow-x-auto"><code>git pull
cd server && go build -o pemburu-komen-judol ./cmd/server
cd ../client && npm install && npm run build && npm run cp-build</code></pre>

              <p className="mt-4">{t('updateWithDocker')}</p>
              <pre className="bg-muted p-3 rounded-md text-sm overflow-x-auto"><code>git pull
docker-compose down
docker-compose up -d --build</code></pre>

              <p className="mt-4">{t('updateFromRelease')}</p>
            </FaqItem>

            <FaqItem question={t('canDeployOnCloudQ')}>
              <p>{t('canDeployOnCloudA')}</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>{t('awsPlatform')}</li>
                <li>{t('gcpPlatform')}</li>
                <li>{t('azurePlatform')}</li>
                <li>{t('anyDockerPlatform')}</li>
              </ul>
            </FaqItem>
          </div>
        </div>

        <div className="bg-card/50 rounded-xl p-6 shadow-sm border border-border">
          <h2 className="text-2xl font-semibold mb-4 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
            </svg>
            {t('usageFeatures')}
          </h2>

          <div className="divide-y divide-border">
            <FaqItem question={t('howSpamDetectionWorksQ')}>
              <p>{t('howSpamDetectionWorksA')}</p>
              <ol className="list-decimal pl-5 space-y-1">
                <li><strong>{t('stylizedTextDetectionTitleFaq')}</strong>{t('stylizedTextDetectionDetailFaq')}</li>
                <li><strong>{t('obfuscatedTextDetectionTitleFaq')}</strong>{t('obfuscatedTextDetectionDetailFaq')}</li>
                <li><strong>{t('blacklistedWordsTitleFaq')}</strong>{t('blacklistedWordsDetailFaq')}</li>
                <li><strong>{t('similarCommentDetectionTitleFaq')}</strong>{t('similarCommentDetectionDetailFaq')}</li>
              </ol>
              <p>{t('configurableSensitivity')}</p>
            </FaqItem>

            <FaqItem question={t('howToBulkModerateQ')}>
              <p>{t('howToBulkModerateA')}</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>{t('filterBySpamScore')}</li>
                <li>{t('batchActionsMenu')}</li>
                <li>{t('autoModerationRules')}</li>
              </ul>
              <p>{t('bulkModerateSeeUserGuidePart1')}<Link to="/docs/user-guide#comment-management" className="text-blue-500 hover:text-blue-700 transition-colors">{t('commentManagementLinkText')}</Link>{t('bulkModerateSeeUserGuidePart2')}</p>
            </FaqItem>

            <FaqItem question={t('canCustomizeSpamSettingsQ')}>
              <p>{t('canCustomizeSpamSettingsA')}</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>{t('adjustSensitivityThresholds')}</li>
                <li>{t('addRemoveBlacklistWords')}</li>
                <li>{t('enableDisableDetectionMethods')}</li>
                <li>{t('configureAutoActions')}</li>
              </ul>
            </FaqItem>

            <FaqItem question={t('multiLanguageSupportQ')}>
              <p>{t('multiLanguageSupportA')}</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>{t('englishLang')}</li>
                <li>{t('indonesianLang')}</li>
                <li>{t('spanishLang')}</li>
                <li>{t('frenchLang')}</li>
                <li>{t('germanLang')}</li>
                <li>{t('japaneseLang')}</li>
                <li>{t('andMoreLang')}</li>
              </ul>
              <p>{t('seeTranslationsDocPart1')}<Link to="/docs/translations" className="text-blue-500 hover:text-blue-700 transition-colors">{t('translationsDocumentationText')}</Link>{t('seeTranslationsDocPart2')}</p>
            </FaqItem>
          </div>
        </div>

        <div className="bg-card/50 rounded-xl p-6 shadow-sm border border-border">
          <h2 className="text-2xl font-semibold mb-4 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {t('troubleshooting')}
          </h2>

          <div className="divide-y divide-border">
            <FaqItem question={t('quotaExceededErrorQ')}>
              <p>{t('quotaExceededErrorA')}</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>{t('waitQuotaReset')}</li>
                <li>{t('requestQuotaIncrease')}</li>
                <li>{t('optimizeApiCall')}</li>
                <li>{t('enableCachingReduceApi')}</li>
              </ul>
            </FaqItem>

            <FaqItem question={t('appSlowQ')}>
              <p>{t('appSlowA')}</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>{t('ensureDbIndexed')}</li>
                <li>{t('increaseServerResources')}</li>
                <li>{t('enableCachingFrequentlyAccessed')}</li>
                <li>{t('limitDateRange')}</li>
                <li>{t('scheduleBackgroundTasks')}</li>
              </ul>
            </FaqItem>

            <FaqItem question={t('howToGetHelpQ')}>
              <p>{t('howToGetHelpA')}</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>{t('checkThe')}<Link to="/docs/user-guide#troubleshooting" className="text-blue-500 hover:text-blue-700 transition-colors">{t('troubleshootingLinkText')}</Link>{t('sectionInUserGuide')}</li>
                <li>{t('searchSimilarIssuesOnThe')}<a href="https://github.com/rusman-plat-d/pemburu-komen-judol/issues" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700 transition-colors">{t('githubIssuesText')}</a>{t('pageText')}</li>
                <li>{t('createNewIssue')}</li>
                <li>{t('contactDeveloperDirectlyAt')}<a href="mailto:hwalyonglance@gmail.com" className="text-blue-500 hover:text-blue-700 transition-colors">hwalyonglance@gmail.com</a></li>
              </ul>
            </FaqItem>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-6 shadow-md mt-8 text-center">
        <h3 className="text-xl font-semibold mb-2">{t('stillHaveQuestions')}</h3>
        <p>
          {t('stillHaveQuestionsAPart1')}
          <Link to="/docs/user-guide" className="text-blue-500 hover:text-blue-700 transition-colors font-medium">{t('userGuideText')}</Link>
          {t('stillHaveQuestionsAPart2')}
          <a href="https://github.com/rusman-plat-d/pemburu-komen-judol/issues" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700 transition-colors font-medium">{t('submitAnIssueText')}</a>
          {t('stillHaveQuestionsAPart3')}
        </p>
      </div>
    </div>
  );
}

export default FaqDoc;
