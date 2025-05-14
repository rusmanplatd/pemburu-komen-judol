import { useLanguageStore } from "../../store/languageStore";
import { useTranslation } from "../../lib/translations";

export function TechnicalDoc() {
  const { language } = useLanguageStore();
  const { t } = useTranslation(language);

  return (
    <div className="prose prose-sm md:prose-base lg:prose-lg dark:prose-invert mx-auto">
      <h1 className="text-4xl font-bold tracking-tight mb-6 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">{t('technicalDocumentation')}</h1>
      
      <div className="bg-card rounded-xl p-6 shadow-md mb-8">
        <p className="lead text-lg">
          {t('technicalDocIntro')}
        </p>
      </div>

      <section id="system-architecture">
        <h2 className="text-2xl font-semibold mb-4 border-b pb-2">{t('systemArchitecture')}</h2>
        
        <div className="mb-6">
          <p>
            {t('platformArchitectureIntro')}
          </p>
        </div>
        
        <div className="space-y-8">
          <div>
            <h3 className="text-xl font-medium mb-3">{t('backend')} (Go)</h3>
            <p className="mb-4">
              {t('backendDescription')}
            </p>

            <h4 className="text-lg font-medium mb-3">{t('keyComponents')}</h4>
            <div className="space-y-4">
              <div className="bg-card/50 rounded-xl p-5 shadow-sm border border-border">
                <h5 className="font-semibold mb-2">{t('authenticationSystem')}</h5>
                <ul className="list-disc list-inside space-y-1">
                  <li>{t('oauthFlow')}</li>
                  <li>{t('jwtTokenGeneration')}</li>
                  <li>{t('secureSessionManagement')}</li>
                </ul>
              </div>
              
              <div className="bg-card/50 rounded-xl p-5 shadow-sm border border-border">
                <h5 className="font-semibold mb-2">{t('youtubeService')}</h5>
                <ul className="list-disc list-inside space-y-1">
                  <li>{t('youtubeApiIntegration')}</li>
                  <li>{t('rateLimiting')}</li>
                  <li>{t('dataRetrieval')}</li>
                  <li>{t('asyncDataFetching')}</li>
                  <li>{t('cachingMechanism')}</li>
                </ul>
              </div>
              
              <div className="bg-card/50 rounded-xl p-5 shadow-sm border border-border">
                <h5 className="font-semibold mb-2">{t('commentManagement')}</h5>
                <ul className="list-disc list-inside space-y-1">
                  <li>{t('crudOperations')}</li>
                  <li>{t('paginationSupport')}</li>
                  <li>{t('replyHandling')}</li>
                  <li>{t('bulkCommentModeration')}</li>
                  <li>{t('commentHistoryTracking')}</li>
                </ul>
              </div>
              
              <div className="bg-card/50 rounded-xl p-5 shadow-sm border border-border">
                <h5 className="font-semibold mb-2">{t('spamDetectionSystem')}</h5>
                <ul className="list-disc list-inside space-y-1">
                  <li>{t('stylizedTextDetection')}</li>
                  <li>{t('obfuscatedTextDetection')}</li>
                  <li>{t('blacklistedWordDetection')}</li>
                  <li>{t('similarCommentDetection')}</li>
                  <li>{t('aiSpamRecognition')}</li>
                  <li>{t('adaptiveLearning')}</li>
                  <li>{t('multiLanguageSpamDetection')}</li>
                </ul>
              </div>
              
              <div className="bg-card/50 rounded-xl p-5 shadow-sm border border-border">
                <h5 className="font-semibold mb-2">{t('dataPersistence')}</h5>
                <ul className="list-disc list-inside space-y-1">
                  <li>{t('postgresqlDatabase')}</li>
                  <li>{t('efficientQuerying')}</li>
                  <li>{t('dataNormalization')}</li>
                  <li>{t('dbMigrationSystem')}</li>
                  <li>{t('dbBackupRestore')}</li>
                </ul>
              </div>
              
              <div className="bg-card/50 rounded-xl p-5 shadow-sm border border-border">
                <h5 className="font-semibold mb-2">{t('loggingSystem')}</h5>
                <ul className="list-disc list-inside space-y-1">
                  <li>{t('structuredLogging')}</li>
                  <li>{t('multipleOutputChannels')}</li>
                  <li>{t('logRotation')}</li>
                  <li>{t('configurableLogLevels')}</li>
                  <li>{t('errorReportingMonitoring')}</li>
                </ul>
              </div>
              
              <div className="bg-card/50 rounded-xl p-5 shadow-sm border border-border">
                <h5 className="font-semibold mb-2">{t('apiArchitecture')}</h5>
                <ul className="list-disc list-inside space-y-1">
                  <li>{t('restfulApiDesign')}</li>
                  <li>{t('openapiSwaggerDoc')}</li>
                  <li>{t('apiRateLimiting')}</li>
                  <li>{t('corsConfiguration')}</li>
                </ul>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-xl font-medium mb-3">{t('frontend')} (React)</h3>
            <p className="mb-4">
              {t('frontendDescription')}
            </p>

            <h4 className="text-lg font-medium mb-3">{t('keyComponents')}</h4>
            <div className="space-y-4">
              <div className="bg-card/50 rounded-xl p-5 shadow-sm border border-border">
                <h5 className="font-semibold mb-2">{t('coreTechStack')}</h5>
                <ul className="list-disc list-inside space-y-1">
                  <li>{t('react18Tech')}</li>
                  <li>{t('typescriptTech')}</li>
                  <li>{t('viteTech')}</li>
                  <li>{t('tailwindTech')}</li>
                  <li>{t('shadcnTech')}</li>
                </ul>
              </div>
              
              <div className="bg-card/50 rounded-xl p-5 shadow-sm border border-border">
                <h5 className="font-semibold mb-2">{t('authenticationFlow')}</h5>
                <ul className="list-disc list-inside space-y-1">
                  <li>{t('secureGoogleOAuth')}</li>
                  <li>{t('jwtTokenManagement')}</li>
                  <li>{t('protectedRoutes')}</li>
                  <li>{t('automaticTokenRefresh')}</li>
                  <li>{t('persistentAuthState')}</li>
                </ul>
              </div>
              
              <div className="bg-card/50 rounded-xl p-5 shadow-sm border border-border">
                <h5 className="font-semibold mb-2">{t('dashboard')}</h5>
                <ul className="list-disc list-inside space-y-1">
                  <li>{t('channelStatisticsOverview')}</li>
                  <li>{t('performanceMetrics')}</li>
                  <li>{t('recentActivitySummary')}</li>
                  <li>{t('interactiveDataViz')}</li>
                  <li>{t('customizableWidgets')}</li>
                  <li>{t('realTimeDataUpdates')}</li>
                </ul>
              </div>
              
              <div className="bg-card/50 rounded-xl p-5 shadow-sm border border-border">
                <h5 className="font-semibold mb-2">{t('videoManagement')}</h5>
                <ul className="list-disc list-inside space-y-1">
                  <li>{t('videoGallery')}</li>
                  <li>{t('filteringAndSearch')}</li>
                  <li>{t('detailedVideoStatistics')}</li>
                  <li>{t('videoPerfTracking')}</li>
                  <li>{t('thumbnailManagement')}</li>
                  <li>{t('batchVideoOps')}</li>
                </ul>
              </div>
              
              <div className="bg-card/50 rounded-xl p-5 shadow-sm border border-border">
                <h5 className="font-semibold mb-2">{t('commentModeration')}</h5>
                <ul className="list-disc list-inside space-y-1">
                  <li>{t('viewAddEditDeleteComments')}</li>
                  <li>{t('replyToComments')}</li>
                  <li>{t('reportInappropriateContent')}</li>
                  <li>{t('moderateComments')}</li>
                  <li>{t('spamDetectionVisualization')}</li>
                  <li>{t('advancedCommentFiltering')}</li>
                  <li>{t('bulkModerationActions')}</li>
                  <li>{t('commentSentimentAnalysis')}</li>
                </ul>
              </div>
              
              <div className="bg-card/50 rounded-xl p-5 shadow-sm border border-border">
                <h5 className="font-semibold mb-2">{t('blacklistManagement')}</h5>
                <ul className="list-disc list-inside space-y-1">
                  <li>{t('viewAddEditRemoveBlacklist')}</li>
                  <li>{t('categoryBasedBlacklist')}</li>
                  <li>{t('importExportBlacklist')}</li>
                  <li>{t('patternBasedBlacklist')}</li>
                </ul>
              </div>
              
              <div className="bg-card/50 rounded-xl p-5 shadow-sm border border-border">
                <h5 className="font-semibold mb-2">{t('stateManagement')}</h5>
                <ul className="list-disc list-inside space-y-1">
                  <li>{t('reactContextApi')}</li>
                  <li>{t('customHooksSharedFunc')}</li>
                  <li>{t('optimizedRerendering')}</li>
                  <li>{t('localStorageSettings')}</li>
                </ul>
              </div>
              
              <div className="bg-card/50 rounded-xl p-5 shadow-sm border border-border">
                <h5 className="font-semibold mb-2">{t('accessibilityInternationalization')}</h5>
                <ul className="list-disc list-inside space-y-1">
                  <li>{t('wcagCompliant')}</li>
                  <li>{t('multiLanguageSupport')}</li>
                  <li>{t('rtlSupport')}</li>
                  <li>{t('darkModeHighContrastThemes')}</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="api-reference" className="mt-12">
        <h2 className="text-2xl font-semibold mb-4 border-b pb-2">{t('apiReference')}</h2>
        
        <div className="space-y-8">
          <div>
            <h3 className="text-xl font-medium mb-3">{t('authenticationEndpoints')}</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-border">
                <thead>
                  <tr className="bg-muted/50">
                    <th className="px-4 py-3 text-left text-sm font-semibold">{t('endpoint')}</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">{t('method')}</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">{t('description')}</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">{t('requestBody')}</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">{t('response')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  <tr>
                    <td className="px-4 py-3 text-sm"><code>/api/auth/google/login</code></td>
                    <td className="px-4 py-3 text-sm">GET</td>
                    <td className="px-4 py-3 text-sm">{t('initiateGoogleOAuthLogin')}</td>
                    <td className="px-4 py-3 text-sm">{t('none')}</td>
                    <td className="px-4 py-3 text-sm">{t('redirectsToGoogleOAuth')}</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 text-sm"><code>/api/auth/google/callback</code></td>
                    <td className="px-4 py-3 text-sm">GET</td>
                    <td className="px-4 py-3 text-sm">{t('oauthCallbackFromGoogle')}</td>
                    <td className="px-4 py-3 text-sm">{t('none')}</td>
                    <td className="px-4 py-3 text-sm">{t('redirectsWithJWTToken')}</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 text-sm"><code>/api/auth/logout</code></td>
                    <td className="px-4 py-3 text-sm">GET</td>
                    <td className="px-4 py-3 text-sm">{t('logoutUser')}</td>
                    <td className="px-4 py-3 text-sm">{t('none')}</td>
                    <td className="px-4 py-3 text-sm">{t('successMessage')}</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 text-sm"><code>/api/auth/user</code></td>
                    <td className="px-4 py-3 text-sm">GET</td>
                    <td className="px-4 py-3 text-sm">{t('getCurrentUserInfo')}</td>
                    <td className="px-4 py-3 text-sm">{t('none')}</td>
                    <td className="px-4 py-3 text-sm">{t('userObject')}</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 text-sm"><code>/api/auth/refresh</code></td>
                    <td className="px-4 py-3 text-sm">GET</td>
                    <td className="px-4 py-3 text-sm">{t('refreshJwtToken')}</td>
                    <td className="px-4 py-3 text-sm">{t('none')}</td>
                    <td className="px-4 py-3 text-sm">{t('newJwtToken')}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <div>
            <h3 className="text-xl font-medium mb-3">{t('videoEndpoints')}</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-border">
                <thead>
                  <tr className="bg-muted/50">
                    <th className="px-4 py-3 text-left text-sm font-semibold">{t('endpoint')}</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">{t('method')}</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">{t('description')}</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">{t('requestBody')}</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">{t('response')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  <tr>
                    <td className="px-4 py-3 text-sm"><code>/api/videos</code></td>
                    <td className="px-4 py-3 text-sm">GET</td>
                    <td className="px-4 py-3 text-sm">{t('getAllVideos')}</td>
                    <td className="px-4 py-3 text-sm">{t('none')}</td>
                    <td className="px-4 py-3 text-sm">{t('arrayOfVideoObjects')}</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 text-sm"><code>/api/videos/:id</code></td>
                    <td className="px-4 py-3 text-sm">GET</td>
                    <td className="px-4 py-3 text-sm">{t('getVideoById')}</td>
                    <td className="px-4 py-3 text-sm">{t('none')}</td>
                    <td className="px-4 py-3 text-sm">{t('videoObject')}</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 text-sm"><code>/api/videos/:id/comments</code></td>
                    <td className="px-4 py-3 text-sm">GET</td>
                    <td className="px-4 py-3 text-sm">{t('getCommentsForVideo')}</td>
                    <td className="px-4 py-3 text-sm">{t('none')}</td>
                    <td className="px-4 py-3 text-sm">{t('arrayOfCommentObjects')}</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 text-sm"><code>/api/videos/:id/refresh</code></td>
                    <td className="px-4 py-3 text-sm">POST</td>
                    <td className="px-4 py-3 text-sm">{t('refreshVideoData')}</td>
                    <td className="px-4 py-3 text-sm">{t('none')}</td>
                    <td className="px-4 py-3 text-sm">{t('updatedVideoObject')}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <section id="database-schema" className="mt-12">
        <h2 className="text-2xl font-semibold mb-4 border-b pb-2">{t('databaseSchema')}</h2>
        <p className="mb-4">{t('databaseSchemaDescription')}</p>
        
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-medium mb-3">{t('usersTable')}</h3>
            <div className="bg-muted rounded-md p-4 overflow-x-auto">
              <pre className="text-sm">
{`CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    google_id VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    picture VARCHAR(255),
    access_token TEXT,
    refresh_token TEXT,
    token_expiry TIMESTAMP,
    preferences JSONB DEFAULT '{}',
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`}
              </pre>
            </div>
          </div>
          
          <div>
            <h3 className="text-xl font-medium mb-3">{t('videosTable')}</h3>
            <div className="bg-muted rounded-md p-4 overflow-x-auto">
              <pre className="text-sm">
{`CREATE TABLE videos (
    id SERIAL PRIMARY KEY,
    youtube_id VARCHAR(255) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    thumbnail_url VARCHAR(255),
    published_at TIMESTAMP,
    view_count INTEGER DEFAULT 0,
    like_count INTEGER DEFAULT 0,
    comment_count INTEGER DEFAULT 0,
    video_duration VARCHAR(20),
    category_id INTEGER,
    tags TEXT[],
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    last_synced_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_videos_youtube_id ON videos(youtube_id);
CREATE INDEX idx_videos_user_id ON videos(user_id);`}
              </pre>
            </div>
          </div>
          
          <div>
            <h3 className="text-xl font-medium mb-3">{t('commentsTable')}</h3>
            <div className="bg-muted rounded-md p-4 overflow-x-auto">
              <pre className="text-sm">
{`CREATE TABLE comments (
    id SERIAL PRIMARY KEY,
    youtube_id VARCHAR(255) UNIQUE NOT NULL,
    video_id INTEGER REFERENCES videos(id) ON DELETE CASCADE,
    author_name VARCHAR(255) NOT NULL,
    author_channel_id VARCHAR(255),
    author_profile_image VARCHAR(255),
    content TEXT NOT NULL,
    published_at TIMESTAMP,
    updated_at TIMESTAMP,
    like_count INTEGER DEFAULT 0,
    is_reply BOOLEAN DEFAULT FALSE,
    parent_id VARCHAR(255),
    spam_score FLOAT DEFAULT 0,
    is_spam BOOLEAN DEFAULT FALSE,
    moderation_status VARCHAR(50) DEFAULT 'unmoderated',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_comments_video_id ON comments(video_id);
CREATE INDEX idx_comments_youtube_id ON comments(youtube_id);
CREATE INDEX idx_comments_parent_id ON comments(parent_id);
CREATE INDEX idx_comments_is_spam ON comments(is_spam);`}
              </pre>
            </div>
          </div>
          
          <div>
            <h3 className="text-xl font-medium mb-3">{t('blacklistTable')}</h3>
            <div className="bg-muted rounded-md p-4 overflow-x-auto">
              <pre className="text-sm">
{`CREATE TABLE blacklist_entries (
    id SERIAL PRIMARY KEY,
    type VARCHAR(50) NOT NULL, -- 'word', 'phrase', 'pattern', 'channel'
    value TEXT NOT NULL,
    category VARCHAR(100),
    description TEXT,
    is_regex BOOLEAN DEFAULT FALSE,
    is_case_sensitive BOOLEAN DEFAULT FALSE,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_blacklist_entries_type ON blacklist_entries(type);
CREATE INDEX idx_blacklist_entries_user_id ON blacklist_entries(user_id);`}
              </pre>
            </div>
          </div>
          
          <div>
            <h3 className="text-xl font-medium mb-3">{t('spamDetectionRulesTable')}</h3>
            <div className="bg-muted rounded-md p-4 overflow-x-auto">
              <pre className="text-sm">
{`CREATE TABLE spam_detection_rules (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    rule_pattern TEXT NOT NULL,
    weight FLOAT DEFAULT 1.0,
    is_active BOOLEAN DEFAULT TRUE,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_spam_detection_rules_user_id ON spam_detection_rules(user_id);`}
              </pre>
            </div>
          </div>
        </div>
      </section>
      
      <section id="security-considerations" className="mt-12">
        <h2 className="text-2xl font-semibold mb-4 border-b pb-2">{t('securityConsiderations')}</h2>
        
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-medium mb-3">{t('authenticationSecurity')}</h3>
            <ul className="list-disc list-inside space-y-2">
              <li>{t('jwtTokensExpiration')}</li>
              <li>{t('secureOauthStorage')}</li>
              <li>{t('httpsEnforcement')}</li>
              <li>{t('rateLimitAuthEndpoints')}</li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-xl font-medium mb-3">{t('apiSecurity')}</h3>
            <ul className="list-disc list-inside space-y-2">
              <li>{t('tokenValidationProtectedEndpoints')}</li>
              <li>{t('corsPreventUnauthorized')}</li>
              <li>{t('inputValidationSanitization')}</li>
              <li>{t('rateLimitPreventAbuse')}</li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-xl font-medium mb-3">{t('dataProtection')}</h3>
            <ul className="list-disc list-inside space-y-2">
              <li>{t('dataEncryptionSensitiveInfo')}</li>
              <li>{t('accessControlUserRoles')}</li>
              <li>{t('regularSecurityAudits')}</li>
              <li>{t('automatedBackupsEncryption')}</li>
            </ul>
          </div>
        </div>
      </section>
      
      <section id="performance-optimization" className="mt-12">
        <h2 className="text-2xl font-semibold mb-4 border-b pb-2">{t('performanceOptimization')}</h2>
        
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-medium mb-3">{t('backendPerformance')}</h3>
            <ul className="list-disc list-inside space-y-2">
              <li>{t('dbQueryOptimization')}</li>
              <li>{t('dbConnectionPooling')}</li>
              <li>{t('asyncProcessingTimeConsuming')}</li>
              <li>{t('apiResponseCaching')}</li>
              <li>{t('horizontalScaling')}</li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-xl font-medium mb-3">{t('frontendPerformance')}</h3>
            <ul className="list-disc list-inside space-y-2">
              <li>{t('codeSplittingLazyLoading')}</li>
              <li>{t('resourceOptimization')}</li>
              <li>{t('clientSideCaching')}</li>
              <li>{t('virtualRenderingLargeLists')}</li>
              <li>{t('optimizedReactRerendering')}</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

export default TechnicalDoc;