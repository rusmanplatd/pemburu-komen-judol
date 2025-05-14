import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Alert, AlertDescription } from '../components/ui/alert';
import { useAuthStore } from '../store/authStore';
import { useLanguageStore } from '../store/languageStore';
import { useTranslation } from '../lib/translations';
import { VideoIcon, AlertCircle } from 'lucide-react';
import { Layout } from '@/components/ui/layout/Layout';
import { PageTitle } from '@/components/ui/PageTitle';

export function LoginPage() {
  const { isAuthenticated, login, error } = useAuthStore();
  const { language } = useLanguageStore();
  const { t } = useTranslation(language);
  const [loginAttempted, setLoginAttempted] = useState(false);
  const navigate = useNavigate();

  // Parse hash for tokens on mount
  useEffect(() => {
    const hashParams = new URLSearchParams(
      window.location.hash.substring(1) // remove the # character
    );

    const token = hashParams.get('token');
    const refreshToken = hashParams.get('refresh_token');

    if (token && refreshToken) {
      // Clear the hash to avoid tokens staying in the URL
      window.history.replaceState(null, '', window.location.pathname);

      // Authenticate with the received tokens
      login(token, refreshToken);
    }
  }, [login]);

  // Redirect to dashboard if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  const handleLogin = () => {
    setLoginAttempted(true);
    login();
  };

  return (
    <>
      <PageTitle title="login" />
      <Layout requireAuth={false}>
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
          <div className="w-full max-w-md p-6 bg-card rounded-lg shadow-md">
            <div className="text-center mb-8">
              <div className="flex justify-center mb-4">
                <VideoIcon className="h-12 w-12 text-primary" />
              </div>
              <h1 className="text-2xl font-bold">{t('appName')}</h1>
              <p className="text-muted-foreground mt-2">
                {t('monitorManage')}
              </p>
            </div>

            {error && (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {loginAttempted && (
              <div className="mb-4 p-4 text-sm bg-yellow-50 text-yellow-800 rounded-md">
                {t('redirectedBack')}
              </div>
            )}

            <Button onClick={handleLogin} className="w-full">
              <img
                src="/google-logo.svg"
                alt="Google"
                className="h-5 w-5 mr-2"
              />
              {t('signInWithGoogle')}
            </Button>

            <div className="mt-8 text-center text-sm text-muted-foreground">
              <p>
                {t('bySigningIn')}{' '}
                <a href="/terms" className="text-primary hover:underline">
                  {t('termsOfService')}
                </a>{' '}
                {t('and')}{' '}
                <a href="/privacy" className="text-primary hover:underline">
                  {t('privacyPolicy')}
                </a>
              </p>
            </div>
          </div>

          <div className="mt-8 max-w-md text-sm text-muted-foreground">
            <h3 className="font-semibold mb-2">{t('troubleshooting')}</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>{t('enableCookies')}</li>
              <li>{t('useIncognito')}</li>
              <li>{t('disableBlockers')}</li>
              <li>{t('supportedBrowsers')}</li>
            </ul>
          </div>
        </div>
      </Layout>
    </>
  );
}
