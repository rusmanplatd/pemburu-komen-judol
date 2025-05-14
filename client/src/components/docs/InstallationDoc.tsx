import { useLanguageStore } from "../../store/languageStore";
import { useTranslation } from "../../lib/translations";
import { Link } from "react-router-dom";

export function InstallationDoc() {
  const { language } = useLanguageStore();
  const { t } = useTranslation(language);

  return (
    <div className="prose prose-sm md:prose-base lg:prose-lg dark:prose-invert mx-auto">
      <h1 className="text-4xl font-bold tracking-tight mb-6 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">{t('installationGuideTitle')}</h1>

      <div className="bg-card rounded-xl p-6 shadow-md mb-8">
        <p className="lead text-lg">
          {t('installationGuideIntro')}
        </p>
      </div>

      <div className="space-y-12">
        <section id="installation-options">
          <h2 className="text-2xl font-semibold mb-4 border-b pb-2">{t('installationOptions')}</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
            <div className="bg-card/50 rounded-xl p-6 shadow-sm border border-border">
              <h3 className="text-xl font-medium mb-3 flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                {t('githubRelease')}
              </h3>
              <p className="text-sm text-muted-foreground mb-4">{t('recommendedMostUsers')}</p>
              <ul className="list-disc list-inside text-sm space-y-1">
                <li>{t('preBuiltBinaries')}</li>
                <li>{t('easiestSetup')}</li>
                <li>{t('minimalTechKnowledge')}</li>
              </ul>
              <div className="mt-4">
                <a href="#github-release-installation" className="text-blue-500 hover:text-blue-700 transition-colors text-sm font-medium">
                  {t('viewInstructions')}
                </a>
              </div>
            </div>

            <div className="bg-card/50 rounded-xl p-6 shadow-sm border border-border">
              <h3 className="text-xl font-medium mb-3 flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                {t('docker')}
              </h3>
              <p className="text-sm text-muted-foreground mb-4">{t('recommendedContainerized')}</p>
              <ul className="list-disc list-inside text-sm space-y-1">
                <li>{t('containerizedDeployment')}</li>
                <li>{t('consistentEnvironment')}</li>
                <li>{t('easyUpdates')}</li>
              </ul>
              <div className="mt-4">
                <a href="#docker-installation" className="text-blue-500 hover:text-blue-700 transition-colors text-sm font-medium">
                  {t('viewInstructions')}
                </a>
              </div>
            </div>

            <div className="bg-card/50 rounded-xl p-6 shadow-sm border border-border">
              <h3 className="text-xl font-medium mb-3 flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                </svg>
                {t('buildFromSource')}
              </h3>
              <p className="text-sm text-muted-foreground mb-4">{t('forDevelopersAdvanced')}</p>
              <ul className="list-disc list-inside text-sm space-y-1">
                <li>{t('fullControlBuild')}</li>
                <li>{t('latestFeatures')}</li>
                <li>{t('abilityModifyCode')}</li>
              </ul>
              <div className="mt-4">
                <Link to="/docs/build-from-source" className="text-blue-500 hover:text-blue-700 transition-colors text-sm font-medium">
                  {t('viewInstructions')}
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section id="prerequisites">
          <h2 className="text-2xl font-semibold mb-4 border-b pb-2">{t('prerequisites')}</h2>

          <p className="mb-4">{t('prerequisitesIntro')}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-card/50 rounded-xl p-6 shadow-sm border border-border">
              <h3 className="text-xl font-medium mb-3">{t('systemRequirements')}</h3>
              <ul className="list-disc list-inside space-y-2">
                <li>{t('osRequirement')}</li>
                <li>{t('ramRequirement')}</li>
                <li>{t('diskSpaceRequirement')}</li>
                <li>{t('internetRequirementInstall')}</li>
              </ul>
            </div>

            <div className="bg-card/50 rounded-xl p-6 shadow-sm border border-border">
              <h3 className="text-xl font-medium mb-3">{t('requiredServices')}</h3>
              <ul className="list-disc list-inside space-y-2">
                <li>{t('postgresRequirement')}</li>
                <li>{t('googleDevAccountRequirement')}</li>
              </ul>
              <div className="mt-4">
                <Link to="/docs/dependencies-setup" className="text-blue-500 hover:text-blue-700 transition-colors text-sm font-medium">
                  {t('viewDepsSetupGuide')}
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section id="github-release-installation">
          <h2 className="text-2xl font-semibold mb-4 border-b pb-2">{t('githubReleaseInstall')}</h2>

          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-medium mb-3">{t('step1DownloadRelease')}</h3>
              <p className="mb-3">
                {t('installationVisitText')}
                <a href="https://github.com/rusman-plat-d/pemburu-komen-judol/releases" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700 transition-colors">
                  {t('installationGithubReleasesLinkText')}
                </a>
                {t('installationDownloadVersionText')}
              </p>

              <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                <code className="text-sm">
                  # {t('linux64')}<br/>
                  pemburu-komen-judol-linux-amd64<br/><br/>

                  # {t('macos64')}<br/>
                  pemburu-komen-judol-darwin-amd64<br/><br/>

                  # {t('windows64')}<br/>
                  pemburu-komen-judol-windows-amd64.exe
                </code>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-medium mb-3">{t('step2ConfigureApp')}</h3>
              <p className="mb-3">{t('createConfigFile')}</p>

              <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                <code className="text-sm">
                  # {t('copyExampleEnv')}<br/>
                  cp .env.example .env<br/><br/>

                  # {t('editConfigFile')}<br/>
                  nano .env  # {t('orUseAnyTextEditor')}
                </code>
              </div>

              <p className="mb-3">{t('updateEnvValues')}</p>

              <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                <code className="text-sm">
                  PORT=8080<br/>
                  DATABASE_URL=postgres://username:password@localhost:5432/pemburu_komen_judol<br/>
                  GOOGLE_CLIENT_ID=your_client_id<br/>
                  GOOGLE_CLIENT_SECRET=your_client_secret<br/>
                  REDIRECT_URL=http://localhost:8080/api/auth/google/callback<br/>
                  JWT_SECRET=your_random_64_characters_jwt_secret<br/>
                  LOG_LEVEL=info<br/>
                  ENVIRONMENT=production
                </code>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-md p-4 mb-3">
                <p className="text-sm">
                  <strong>{t('noteText')}</strong> {t('installationNoteGhReleasePart1')}
                  <Link to="/docs/dependencies-setup" className="text-blue-500 hover:text-blue-700 transition-colors">
                    {t('dependenciesSetupGuideText')}
                  </Link>
                  {t('installationNoteGhReleasePart2')}
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-medium mb-3">{t('step3RunApp')}</h3>

              <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                <code className="text-sm">
                  # Linux/macOS<br/>
                  chmod +x pemburu-komen-judol<br/>
                  ./pemburu-komen-judol<br/><br/>

                  # Windows<br/>
                  pemburu-komen-judol.exe
                </code>
              </div>

              <p className="mb-3">
                {t('appAvailableAtPart1')}
                <code className="bg-muted px-1 py-0.5 rounded text-sm">http://localhost:8080</code>
                {t('appAvailableAtPart2')}
              </p>
            </div>

            <div>
              <h3 className="text-xl font-medium mb-3">{t('step4SetupServiceOptional')}</h3>
              <p className="mb-3">{t('setupServiceProd')}</p>

              <div className="mb-3">
                <h4 className="font-medium mb-2">{t('linuxSystemd')}</h4>
                <div className="bg-muted rounded-md p-4 overflow-x-auto">
                  <code className="text-sm">
                    # {t('createSystemdFile')}<br/>
                    sudo nano /etc/systemd/system/pemburu-komen-judol.service<br/><br/>

                    # {t('addSystemdContent')}<br/>
                    [Unit]<br/>
                    Description={t('systemdDescription')}<br/>
                    After=network.target postgresql.service<br/><br/>

                    [Service]<br/>
                    User={t('yourUserPlaceholder')}<br/>
                    WorkingDirectory={t('pathToAppPlaceholder')}<br/>
                    ExecStart=/path/to/pemburu-komen-judol/pemburu-komen-judol<br/>
                    Restart=on-failure<br/>
                    RestartSec=5<br/>
                    Environment=PORT=8080<br/><br/>

                    [Install]<br/>
                    WantedBy=multi-user.target<br/><br/>

                    # {t('enableStartService')}<br/>
                    sudo systemctl enable pemburu-komen-judol<br/>
                    sudo systemctl start pemburu-komen-judol
                  </code>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="docker-installation">
          <h2 className="text-2xl font-semibold mb-4 border-b pb-2">{t('dockerInstallation')}</h2>

          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-medium mb-3">{t('step1InstallDockerCompose')}</h3>
              <p className="mb-3">{t('ensureDockerComposeInstalled')}</p>

              <ul className="list-disc list-inside space-y-2 mb-3">
                <li><a href="https://docs.docker.com/get-docker/" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700 transition-colors">{t('dockerInstallGuide')}</a></li>
                <li><a href="https://docs.docker.com/compose/install/" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700 transition-colors">{t('dockerComposeInstallGuide')}</a></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xl font-medium mb-3">{t('step2CloneRepo')}</h3>

              <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                <code className="text-sm">
                  git clone https://github.com/rusman-plat-d/pemburu-komen-judol.git<br/>
                  cd pemburu-komen-judol
                </code>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-medium mb-3">{t('step2ConfigureApp')}</h3>

              <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                <code className="text-sm">
                  # {t('copyExampleEnv')}<br/>
                  cp server/.env.example server/.env<br/><br/>

                  # {t('editTheConfigFile')}<br/>
                  nano server/.env
                </code>
              </div>

              <p className="mb-3">{t('updateEnvValues')}</p>

              <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                <code className="text-sm">
                  PORT=8080<br/>
                  DATABASE_URL=postgres://postgres:postgres@db:5432/pemburu_komen_judol<br/>
                  GOOGLE_CLIENT_ID=your_client_id<br/>
                  GOOGLE_CLIENT_SECRET=your_client_secret<br/>
                  REDIRECT_URL=http://localhost:8080/api/auth/google/callback<br/>
                  JWT_SECRET=your_random_64_characters_jwt_secret<br/>
                  LOG_LEVEL=info<br/>
                  ENVIRONMENT=production
                </code>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-md p-4 mb-3">
                <p className="text-sm">
                  <strong>{t('noteText')}</strong> {t('installationNoteDockerPart1')}
                  <code className="bg-muted px-1 py-0.5 rounded text-sm">{t('installationNoteDockerDbName')}</code>
                  {t('installationNoteDockerPart2')}
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-medium mb-3">{t('step4StartDockerContainers')}</h3>

              <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                <code className="text-sm">
                  # {t('startContainersDetached')}<br/>
                  docker-compose up -d
                </code>
              </div>

              <p className="mb-3">{t('willStartThreeContainers')}</p>
              <ul className="list-disc list-inside space-y-2 mb-3">
                <li><strong>app</strong>: {t('appContainerDesc')}</li>
                <li><strong>db</strong>: {t('dbContainerDesc')}</li>
                <li><strong>pgadmin</strong>: {t('pgadminContainerDesc')}</li>
              </ul>
            </div>

            <div>
              <h3 className="text-xl font-medium mb-3">{t('step5AccessApp')}</h3>
              <p className="mb-3">
                {t('appAvailableAtPart1')}
                <code className="bg-muted px-1 py-0.5 rounded text-sm">http://localhost:8080</code>
              </p>
              <p className="mb-3">
                {t('pgAdminAvailableAtPart1')}
                <code className="bg-muted px-1 py-0.5 rounded text-sm">http://localhost:5050</code>
              </p>
            </div>

            <div>
              <h3 className="text-xl font-medium mb-3">{t('step6ManagingApp')}</h3>

              <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                <code className="text-sm">
                  # {t('stopContainers')}<br/>
                  docker-compose down<br/><br/>

                  # {t('viewLogs')}<br/>
                  docker-compose logs -f app<br/><br/>

                  # {t('restartApplication')}<br/>
                  docker-compose restart app
                </code>
              </div>
            </div>
          </div>
        </section>

        <section id="next-steps">
          <h2 className="text-2xl font-semibold mb-4 border-b pb-2">{t('nextSteps')}</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-card/50 rounded-xl p-6 shadow-sm border border-border">
              <h3 className="text-xl font-medium mb-3">{t('configureDependencies')}</h3>
              <p className="mb-3">{t('setupRequiredServices')}</p>
              <ul className="list-disc list-inside space-y-2">
                <li>{t('googleOauthForApi')}</li>
                <li>{t('postgresRequirement')}</li>
              </ul>
              <div className="mt-4">
                <Link to="/docs/dependencies-setup" className="text-blue-500 hover:text-blue-700 transition-colors text-sm font-medium">
                  {t('viewDepsSetupGuide')}
                </Link>
              </div>
            </div>

            <div className="bg-card/50 rounded-xl p-6 shadow-sm border border-border">
              <h3 className="text-xl font-medium mb-3">{t('learnHowToUse')}</h3>
              <p className="mb-3">{t('explorePlatformFeatures')}</p>
              <ul className="list-disc list-inside space-y-2">
                <li>{t('dashboardOverview')}</li>
                <li>{t('videoManagement')}</li>
                <li>{t('commentModeration')}</li>
                <li>{t('spamDetection')}</li>
              </ul>
              <div className="mt-4">
                <Link to="/docs/user-guide" className="text-blue-500 hover:text-blue-700 transition-colors text-sm font-medium">
                  {t('viewUserGuide')}
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section id="troubleshooting">
          <h2 className="text-2xl font-semibold mb-4 border-b pb-2">{t('troubleshooting')}</h2>

          <div className="space-y-4">
            <div>
              <h3 className="text-xl font-medium mb-2">{t('dbConnectionIssues')}</h3>
              <p className="mb-2">{t('ifDbConnectionErrors')}</p>
              <ul className="list-disc list-inside space-y-1">
                <li>{t('verifyPostgresRunning')}</li>
                <li>{t('checkDbCredentials')}</li>
                <li>{t('ensureDbExistsAccessible')}</li>
                <li>{t('checkFirewallRemoteDb')}</li>
              </ul>
            </div>

            <div>
              <h3 className="text-xl font-medium mb-2">{t('oauthConfigIssues')}</h3>
              <p className="mb-2">{t('ifAuthErrors')}</p>
              <ul className="list-disc list-inside space-y-1">
                <li>{t('verifyGoogleOauthCreds')}</li>
                <li>{t('ensureRedirectUriMatches')}</li>
                <li>{t('checkYoutubeApiEnabled')}</li>
              </ul>
            </div>

            <div>
              <h3 className="text-xl font-medium mb-2">{t('appWontStart')}</h3>
              <p className="mb-2">{t('ifAppFailsToStart')}</p>
              <ul className="list-disc list-inside space-y-1">
                <li>{t('checkAppLogs')}</li>
                <li>{t('verifyEnvVarsSet')}</li>
                <li>{t('ensurePortAvailable')}</li>
                <li>{t('checkAnotherInstanceRunning')}</li>
              </ul>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-md p-4">
              <p className="text-sm">
                <strong>{t('needMoreHelpStrongText')}</strong>
                <Link to="/docs/faq" className="text-blue-500 hover:text-blue-700 transition-colors">{t('faq')}</Link>
                {t('orText')}
                <a href="https://github.com/rusman-plat-d/pemburu-komen-judol/issues" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700 transition-colors">
                  {t('submitAnIssueText')}
                </a>
                {t('onGitHubText')}
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default InstallationDoc;
