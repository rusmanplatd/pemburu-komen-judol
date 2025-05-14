import { useLanguageStore } from "../../store/languageStore";
import { useTranslation } from "../../lib/translations";
import { Link } from "react-router-dom";

export function UserGuideDoc() {
  const { language } = useLanguageStore();
  const { t } = useTranslation(language);

  return (
    <div className="prose prose-sm md:prose-base lg:prose-lg dark:prose-invert mx-auto">
      <h1 className="text-4xl font-bold tracking-tight mb-6 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">{t('userGuideTitle')}</h1>
      
      <div className="bg-card rounded-xl p-6 shadow-md mb-8">
        <p className="lead text-lg">
          {t('userGuideLead')}
        </p>
      </div>
      
      <div className="space-y-12">
        <section id="getting-started">
          <h2 className="text-2xl font-semibold mb-4 border-b pb-2">{t('gettingStarted')}</h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-medium mb-3">{t('loggingIn')}</h3>
              <ol className="list-decimal list-inside space-y-2">
                <li>{t('loggingInStep1')}</li>
                <li>{t('loggingInStep2')}</li>
                <li>{t('loggingInStep3')}</li>
                <li>{t('loggingInStep4')}</li>
                <li>{t('loggingInStep5')}</li>
              </ol>
              
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-md p-4 my-4">
                <p className="text-sm">
                  <strong>{t('noteText')}:</strong> {t('loggingInNote')}
                </p>
              </div>
            </div>
            
            <div>
              <h3 className="text-xl font-medium mb-3">{t('userGuideDashboardOverview')}</h3>
              <p className="mb-3">
                {t('userGuideDashboardOverviewDesc')}
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                <div className="bg-card/50 rounded-xl p-6 shadow-sm border border-border">
                  <h4 className="font-medium mb-2">{t('channelStatistics')}</h4>
                  <ul className="list-disc list-inside space-y-1">
                    <li>{t('totalSubscribers')}</li>
                    <li>{t('totalViews')}</li>
                    <li>{t('totalVideos')}</li>
                    <li>{t('recentPerformanceMetrics')}</li>
                  </ul>
                </div>
                
                <div className="bg-card/50 rounded-xl p-6 shadow-sm border border-border">
                  <h4 className="font-medium mb-2">{t('commentActivity')}</h4>
                  <ul className="list-disc list-inside space-y-1">
                    <li>{t('recentComments')}</li>
                    <li>{t('potentialSpamComments')}</li>
                    <li>{t('commentsRequiringModeration')}</li>
                    <li>{t('commentTrendsOverTime')}</li>
                  </ul>
                </div>
              </div>
              
              <div className="bg-muted rounded-md p-4 my-4">
                <img src="/docs/dashboard-overview.png" alt={t('dashboardOverviewAltText')} className="rounded-md shadow-sm border border-border mx-auto" />
              </div>
            </div>
            
            <div>
              <h3 className="text-xl font-medium mb-3">{t('navigation')}</h3>
              <p className="mb-3">
                {t('userGuideNavigationDesc')}
              </p>
              
              <ul className="list-disc list-inside space-y-2">
                <li>{t('navDashboard')}</li>
                <li>{t('navVideos')}</li>
                <li>{t('navComments')}</li>
                <li>{t('navSpamDetection')}</li>
                <li>{t('navBlacklist')}</li>
                <li>{t('navSettings')}</li>
              </ul>
            </div>
          </div>
        </section>
        
        <section id="video-management">
          <h2 className="text-2xl font-semibold mb-4 border-b pb-2">{t('userGuideVideoManagement')}</h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-medium mb-3">{t('viewingYourVideos')}</h3>
              <p className="mb-3">
                {t('viewingYourVideosDesc')}
              </p>
              
              <ol className="list-decimal list-inside space-y-2">
                <li>{t('viewingVideosStep1')}</li>
                <li>{t('viewingVideosStep2')}</li>
                <li>
                  {t('viewingVideosStep3')}
                  <ul className="list-disc list-inside ml-6 mt-2 space-y-1">
                    <li>{t('videoCardThumbnail')}</li>
                    <li>{t('videoCardTitle')}</li>
                    <li>{t('videoCardPublicationDate')}</li>
                    <li>{t('videoCardViewCount')}</li>
                    <li>{t('videoCardLikeCount')}</li>
                    <li>{t('videoCardCommentCount')}</li>
                  </ul>
                </li>
                <li>{t('viewingVideosStep4')}</li>
                <li>{t('viewingVideosStep5')}</li>
              </ol>
              
              <div className="bg-muted rounded-md p-4 my-4">
                <img src="/docs/video-management.png" alt={t('videoManagementAltText')} className="rounded-md shadow-sm border border-border mx-auto" />
              </div>
            </div>
            
            <div>
              <h3 className="text-xl font-medium mb-3">{t('videoDetails')}</h3>
              <p className="mb-3">
                {t('videoDetailsDesc')}
              </p>
              
              <ul className="list-disc list-inside space-y-2">
                <li>{t('videoDetailsPerformance')}</li>
                <li>{t('videoDetailsEngagement')}</li>
                <li>{t('videoDetailsCommentSection')}</li>
                <li>{t('videoDetailsSpamAnalysis')}</li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-xl font-medium mb-3">{t('syncingVideos')}</h3>
              <p className="mb-3">
                {t('syncingVideosDesc')}
              </p>
              
              <ol className="list-decimal list-inside space-y-2">
                <li>{t('syncingVideosStep1')}</li>
                <li>{t('syncingVideosStep2')}</li>
                <li>{t('syncingVideosStep3')}</li>
                <li>{t('syncingVideosStep4')}</li>
              </ol>
              
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-md p-4 my-4">
                <p className="text-sm">
                  <strong>{t('noteText')}:</strong> {t('syncingVideosNote')}
                </p>
              </div>
            </div>
          </div>
        </section>
        
        <section id="comment-management">
          <h2 className="text-2xl font-semibold mb-4 border-b pb-2">{t('userGuideCommentManagement')}</h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-medium mb-3">{t('viewingComments')}</h3>
              <p className="mb-3">
                {t('viewingCommentsDesc')}
              </p>
              
              <ol className="list-decimal list-inside space-y-2">
                <li>{t('viewingCommentsStep1')}</li>
                <li>{t('viewingCommentsStep2')}</li>
                <li>
                  {t('viewingCommentsStep3')}
                  <ul className="list-disc list-inside ml-6 mt-2 space-y-1">
                    <li>{t('commentAuthor')}</li>
                    <li>{t('commentText')}</li>
                    <li>{t('commentTimestamp')}</li>
                    <li>{t('commentLikeCount')}</li>
                    <li>{t('commentSpamScore')}</li>
                    <li>{t('commentModerationStatus')}</li>
                  </ul>
                </li>
              </ol>
            </div>
            
            <div>
              <h3 className="text-xl font-medium mb-3">{t('filteringSearchingComments')}</h3>
              <p className="mb-3">
                {t('filteringSearchingCommentsDesc')}
              </p>
              
              <ul className="list-disc list-inside space-y-2">
                <li>{t('filterSearchSearchBar')}</li>
                <li>{t('filterSearchDateFilter')}</li>
                <li>{t('filterSearchStatusFilter')}</li>
                <li>{t('filterSearchSpamScoreFilter')}</li>
                <li>{t('filterSearchAuthorFilter')}</li>
                <li>{t('filterSearchVideoFilter')}</li>
              </ul>
              
              <div className="bg-muted rounded-md p-4 my-4">
                <img src="/docs/comment-filtering.png" alt={t('commentFilteringAltText')} className="rounded-md shadow-sm border border-border mx-auto" />
              </div>
            </div>
            
            <div>
              <h3 className="text-xl font-medium mb-3">{t('moderatingComments')}</h3>
              <p className="mb-3">
                {t('moderatingCommentsDesc')}
              </p>
              
              <ul className="list-disc list-inside space-y-2">
                <li>{t('moderateApprove')}</li>
                <li>{t('moderateHold')}</li>
                <li>{t('moderateMarkAsSpam')}</li>
                <li>{t('moderateDelete')}</li>
                <li>{t('moderateReply')}</li>
              </ul>
              
              <p className="mt-4 mb-3">
                {t('bulkModerationDesc')}
              </p>
              
              <ol className="list-decimal list-inside space-y-2">
                <li>{t('bulkModerationStep1')}</li>
                <li>{t('bulkModerationStep2')}</li>
                <li>{t('bulkModerationStep3')}</li>
                <li>{t('bulkModerationStep4')}</li>
              </ol>
            </div>
            
            <div>
              <h3 className="text-xl font-medium mb-3">{t('commentNotifications')}</h3>
              <p className="mb-3">
                {t('commentNotificationsDesc')}
              </p>
              
              <ol className="list-decimal list-inside space-y-2">
                <li>{t('commentNotificationsStep1')}</li>
                <li>
                  {t('commentNotificationsStep2')}
                  <ul className="list-disc list-inside ml-6 mt-2 space-y-1">
                    <li>{t('notifyNewComments')}</li>
                    <li>{t('notifyPotentialSpam')}</li>
                    <li>{t('notifyRequireModeration')}</li>
                  </ul>
                </li>
                <li>
                  {t('commentNotificationsStep3')}
                  <ul className="list-disc list-inside ml-6 mt-2 space-y-1">
                    <li>{t('notifyInApp')}</li>
                    <li>{t('notifyEmail')}</li>
                    <li>{t('notifyBrowserPush')}</li>
                  </ul>
                </li>
              </ol>
            </div>
          </div>
        </section>
        
        <section id="spam-detection">
          <h2 className="text-2xl font-semibold mb-4 border-b pb-2">{t('userGuideSpamDetection')}</h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-medium mb-3">{t('howSpamDetectionWorks')}</h3>
              <p className="mb-3">
                {t('howSpamDetectionWorksDesc')}
              </p>
              
              <ul className="list-disc list-inside space-y-2">
                <li>{t('spamDetectStylized')}</li>
                <li>{t('spamDetectObfuscated')}</li>
                <li>{t('spamDetectBlacklisted')}</li>
                <li>{t('spamDetectSimilar')}</li>
                <li>{t('spamDetectPattern')}</li>
              </ul>
              
              <p className="mt-4 mb-3">
                {t('spamScoreDesc')}
              </p>
            </div>
            
            <div>
              <h3 className="text-xl font-medium mb-3">{t('configuringSpamDetection')}</h3>
              <p className="mb-3">
                {t('configuringSpamDetectionDesc')}
              </p>
              
              <ol className="list-decimal list-inside space-y-2">
                <li>{t('configureSpamStep1')}</li>
                <li>
                  {t('configureSpamStep2')}
                  <ul className="list-disc list-inside ml-6 mt-2 space-y-1">
                    <li>{t('sensitivityLow')}</li>
                    <li>{t('sensitivityMedium')}</li>
                    <li>{t('sensitivityHigh')}</li>
                  </ul>
                </li>
                <li>
                  {t('configureSpamStep3')}
                  <ul className="list-disc list-inside ml-6 mt-2 space-y-1">
                    <li>{t('autoActionsExample')}</li>
                  </ul>
                </li>
                <li>{t('configureSpamStep4')}</li>
              </ol>
              
              <div className="bg-muted rounded-md p-4 my-4">
                <img src="/docs/spam-detection-settings.png" alt={t('spamDetectionSettingsAltText')} className="rounded-md shadow-sm border border-border mx-auto" />
              </div>
            </div>
            
            <div>
              <h3 className="text-xl font-medium mb-3">{t('reviewingPotentialSpam')}</h3>
              <p className="mb-3">
                {t('reviewingPotentialSpamDesc')}
              </p>
              
              <ol className="list-decimal list-inside space-y-2">
                <li>{t('reviewSpamStep1')}</li>
                <li>{t('reviewSpamStep2')}</li>
                <li>
                  {t('reviewSpamStep3')}
                  <ul className="list-disc list-inside ml-6 mt-2 space-y-1">
                    <li>{t('reviewSpamReason')}</li>
                    <li>{t('reviewSpamRulesTriggered')}</li>
                    <li>{t('reviewSpamTakeAction')}</li>
                  </ul>
                </li>
                <li>{t('reviewSpamStep4')}</li>
              </ol>
              
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-md p-4 my-4">
                <p className="text-sm">
                  <strong>{t('tiptap')}:</strong> {t('reviewSpamTip')}
                </p>
              </div>
            </div>
          </div>
        </section>
        
        <section id="blacklist-management">
          <h2 className="text-2xl font-semibold mb-4 border-b pb-2">{t('userGuideBlacklistManagement')}</h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-medium mb-3">{t('managingBlacklistedWords')}</h3>
              <p className="mb-3">
                {t('managingBlacklistedWordsDesc')}
              </p>
              
              <ol className="list-decimal list-inside space-y-2">
                <li>{t('blacklistManageStep1')}</li>
                <li>{t('blacklistManageStep2')}</li>
                <li>
                  {t('blacklistManageStep3')}
                  <ul className="list-disc list-inside ml-6 mt-2 space-y-1">
                    <li>{t('blacklistAddEntry')}</li>
                    <li>{t('blacklistEnterWord')}</li>
                    <li>{t('blacklistSelectMatchType')}</li>
                    <li>{t('blacklistSetSeverity')}</li>
                    <li>{t('blacklistClickSave')}</li>
                  </ul>
                </li>
                <li>{t('blacklistManageStep4')}</li>
              </ol>
              
              <div className="bg-muted rounded-md p-4 my-4">
                <img src="/docs/blacklist-management.png" alt={t('blacklistManagementAltText')} className="rounded-md shadow-sm border border-border mx-auto" />
              </div>
            </div>
            
            <div>
              <h3 className="text-xl font-medium mb-3">{t('blacklistCategories')}</h3>
              <p className="mb-3">
                {t('blacklistCategoriesDesc')}
              </p>
              
              <ol className="list-decimal list-inside space-y-2">
                <li>{t('blacklistCategoriesStep1')}</li>
                <li>{t('blacklistCategoriesStep2')}</li>
                <li>{t('blacklistCategoriesStep3')}</li>
                <li>{t('blacklistCategoriesStep4')}</li>
              </ol>
              
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-md p-4 my-4">
                <p className="text-sm">
                  <strong>{t('tiptap')}:</strong> {t('blacklistCategoriesTip')}
                </p>
              </div>
            </div>
            
            <div>
              <h3 className="text-xl font-medium mb-3">{t('importingExportingBlacklists')}</h3>
              <p className="mb-3">
                {t('importExportBlacklistDesc')}
              </p>
              
              <ul className="list-disc list-inside space-y-2">
                <li>{t('exportBlacklist')}</li>
                <li>{t('importBlacklist')}</li>
                <li>{t('mergeOptions')}</li>
              </ul>
            </div>
          </div>
        </section>
        
        <section id="analytics">
          <h2 className="text-2xl font-semibold mb-4 border-b pb-2">{t('userGuideAnalytics')}</h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-medium mb-3">{t('channelAnalytics')}</h3>
              <p className="mb-3">
                {t('userGuideChannelAnalyticsDesc')}
              </p>
              
              <ul className="list-disc list-inside space-y-2">
                <li>{t('growthTrends')}</li>
                <li>{t('videoPerformance')}</li>
                <li>{t('audienceDemographics')}</li>
                <li>{t('trafficSources')}</li>
              </ul>
              
              <div className="bg-muted rounded-md p-4 my-4">
                <img src="/docs/channel-analytics.png" alt={t('channelAnalyticsAltText')} className="rounded-md shadow-sm border border-border mx-auto" />
              </div>
            </div>
            
            <div>
              <h3 className="text-xl font-medium mb-3">{t('commentAnalytics')}</h3>
              <p className="mb-3">
                {t('commentAnalyticsDesc')}
              </p>
              
              <ul className="list-disc list-inside space-y-2">
                <li>{t('commentVolume')}</li>
                <li>{t('sentimentAnalysis')}</li>
                <li>{t('topCommenters')}</li>
                <li>{t('spamTrends')}</li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-xl font-medium mb-3">{t('customReports')}</h3>
              <p className="mb-3">
                {t('customReportsDesc')}
              </p>
              
              <ol className="list-decimal list-inside space-y-2">
                <li>{t('customReportStep1')}</li>
                <li>{t('customReportStep2')}</li>
                <li>{t('customReportStep3')}</li>
                <li>{t('customReportStep4')}</li>
                <li>{t('customReportStep5')}</li>
                <li>{t('customReportStep6')}</li>
                <li>{t('customReportStep7')}</li>
              </ol>
            </div>
          </div>
        </section>
        
        <section id="troubleshooting">
          <h2 className="text-2xl font-semibold mb-4 border-b pb-2">{t('userGuideTroubleshooting')}</h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-medium mb-3">{t('commonIssues')}</h3>
              
              <div className="mb-4">
                <h4 className="font-medium mb-2">{t('authProblems')}</h4>
                <ul className="list-disc list-inside space-y-1">
                  <li><strong>{t('issue')}:</strong> {t('authIssue')}</li>
                  <li><strong>{t('solution')}:</strong> 
                    <ul className="list-disc list-inside ml-6 mt-1">
                      <li>{t('authSolutionClearCache')}</li>
                      <li>{t('authSolutionCorrectAccount')}</li>
                      <li>{t('authSolutionCheckCookies')}</li>
                    </ul>
                  </li>
                </ul>
              </div>
              
              <div className="mb-4">
                <h4 className="font-medium mb-2">{t('missingVideos')}</h4>
                <ul className="list-disc list-inside space-y-1">
                  <li><strong>{t('issue')}:</strong> {t('missingVideosIssue')}</li>
                  <li><strong>{t('solution')}:</strong> 
                    <ul className="list-disc list-inside ml-6 mt-1">
                      <li>{t('missingVideosSolutionSync')}</li>
                      <li>{t('missingVideosSolutionCorrectChannel')}</li>
                      <li>{t('missingVideosSolutionPublicUnlisted')}</li>
                    </ul>
                  </li>
                </ul>
              </div>
              
              <div className="mb-4">
                <h4 className="font-medium mb-2">{t('apiQuotaExceeded')}</h4>
                <ul className="list-disc list-inside space-y-1">
                  <li><strong>{t('issue')}:</strong> {t('apiQuotaIssue')}</li>
                  <li><strong>{t('solution')}:</strong> 
                    <ul className="list-disc list-inside ml-6 mt-1">
                      <li>{t('apiQuotaSolutionWaitReset')}</li>
                      <li>{t('apiQuotaSolutionReduceSyncs')}</li>
                      <li>{t('apiQuotaSolutionRequestIncrease')}</li>
                    </ul>
                  </li>
                </ul>
              </div>
              
              <div className="mb-4">
                <h4 className="font-medium mb-2">{t('commentModerationNotWorking')}</h4>
                <ul className="list-disc list-inside space-y-1">
                  <li><strong>{t('issue')}:</strong> {t('commentModerationIssue')}</li>
                  <li><strong>{t('solution')}:</strong> 
                    <ul className="list-disc list-inside ml-6 mt-1">
                      <li>{t('commentModerationSolutionCheckInternet')}</li>
                      <li>{t('commentModerationSolutionVerifyToken')}</li>
                      <li>{t('commentModerationSolutionCheckPermissions')}</li>
                      <li>{t('commentModerationSolutionLogoutLogin')}</li>
                    </ul>
                  </li>
                </ul>
              </div>
            </div>
            
            <div>
              <h3 className="text-xl font-medium mb-3">{t('gettingSupport')}</h3>
              <p className="mb-3">
                {t('gettingSupportDesc')}
              </p>
              
              <ul className="list-disc list-inside space-y-2">
                <li>Check the <Link to="/docs/faq" className="text-blue-500 hover:text-blue-700 transition-colors">FAQ</Link> for answers to common questions</li>
                <li>Visit the <a href="https://github.com/rusman-plat-d/pemburu-komen-judol/issues" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700 transition-colors">GitHub Issues</a> page to report bugs or request features</li>
                <li>Contact support at <a href="mailto:hwalyonglance@gmail.com" className="text-blue-500 hover:text-blue-700 transition-colors">hwalyonglance@gmail.com</a> for direct assistance</li>
              </ul>
              
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-md p-4 mt-4">
                <p className="text-sm">
                  <strong>{t('tiptap')}:</strong> {t('supportTip')}
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default UserGuideDoc; 