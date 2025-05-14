import { useState, useEffect } from 'react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { useAuthStore } from '../store/authStore';
import { PageTitle } from '@/components/ui/PageTitle';

export function DebugPage() {
  const { user, isAuthenticated, login, logout } = useAuthStore();
  const [token, setToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedRefreshToken = localStorage.getItem('refresh_token');
    setToken(storedToken);
    setRefreshToken(storedRefreshToken);
  }, []);

  const handleClearToken = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refresh_token');
    setToken(null);
    setRefreshToken(null);
  };

  const handleRefreshUser = async () => {
    await login();
    setToken(localStorage.getItem('token'));
    setRefreshToken(localStorage.getItem('refresh_token'));
  };

  // Simulate callback with tokens in URL hash
  const simulateCallback = () => {
    // This is only for testing the hash parsing in LoginPage
    if (token && refreshToken) {
      const url = `/login#token=${token}&refresh_token=${refreshToken}`;
      window.location.href = url;
    } else {
      alert('No tokens available to simulate callback');
    }
  };

  return (
    <>
      <PageTitle title="debug" />
      <div className="container py-8 space-y-6">
        <h1 className="text-2xl font-bold mb-6">Authentication Debug</h1>

        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Authentication Status</CardTitle>
              <CardDescription>Current authentication state</CardDescription>
            </CardHeader>
            <CardContent>
              <p><strong>Is Authenticated:</strong> {isAuthenticated ? 'Yes' : 'No'}</p>
              <p><strong>Has Token:</strong> {token ? 'Yes' : 'No'}</p>
              {token && (
                <p>
                  <strong>Token Preview:</strong>{' '}
                  <code className="text-xs bg-muted p-1 rounded">
                    {token.substring(0, 20)}...
                  </code>
                </p>
              )}
              {refreshToken && (
                <p>
                  <strong>Refresh Token Preview:</strong>{' '}
                  <code className="text-xs bg-muted p-1 rounded">
                    {refreshToken.substring(0, 20)}...
                  </code>
                </p>
              )}

              <div className="flex gap-2 mt-4 flex-wrap">
                {!isAuthenticated && (
                  <Button onClick={function(){login()}}>Login</Button>
                )}
                {isAuthenticated && (
                  <Button onClick={logout} variant="destructive">Logout</Button>
                )}
                <Button onClick={handleRefreshUser} variant="outline">Refresh User</Button>
                {token && (
                  <Button onClick={handleClearToken} variant="outline">Clear Token</Button>
                )}
                {token && refreshToken && (
                  <Button onClick={simulateCallback} variant="outline">
                    Test Callback
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {user && (
            <Card>
              <CardHeader>
                <CardTitle>User Information</CardTitle>
                <CardDescription>Details about the authenticated user</CardDescription>
              </CardHeader>
              <CardContent>
                <p><strong>ID:</strong> {user.id}</p>
                <p><strong>Name:</strong> {user.name}</p>
                <p><strong>Email:</strong> {user.email}</p>
                {user.picture && (
                  <div className="mt-2">
                    <p><strong>Profile Picture:</strong></p>
                    <img
                      src={user.picture}
                      alt={user.name}
                      className="w-16 h-16 rounded-full mt-1"
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Browser Storage</CardTitle>
              <CardDescription>Information stored in localStorage</CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="text-xs bg-muted p-3 rounded overflow-auto max-h-40">
                {JSON.stringify({
                  token: token ? `${token.substring(0, 20)}...` : null,
                  refresh_token: refreshToken ? `${refreshToken.substring(0, 20)}...` : null
                }, null, 2)}
              </pre>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
