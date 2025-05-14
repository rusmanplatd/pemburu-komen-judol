import { BrowserRouter as Router, Routes, Route, Outlet } from "react-router-dom";
import { Toaster } from "sonner";
import { ThemeProvider } from "./components/ui/ThemeProvider";
import { useEffect } from "react";
import { useAuthStore } from "./store/authStore";
import { PageTitle } from "./components/ui/PageTitle";
import { LoginPage } from "./pages/LoginPage";
import { DashboardPage } from "./pages/DashboardPage";
import { VideosPage } from "./pages/VideosPage";
import { VideoDetailPage } from "./pages/VideoDetailPage";
import { ShortsPage } from "./pages/ShortsPage";
import CommentsPage from "./pages/CommentsPage";
import { BlacklistedWordsPage } from "./pages/BlacklistedWordsPage";
import { DebugPage } from "./pages/DebugPage";
import { DocsPage } from "./pages/DocsPage";
import { PrivacyPage } from "./pages/PrivacyPage";
import { TermsOfServicePage } from "./pages/TermsOfServicePage";
import { Layout } from "./components/ui/layout/Layout";

// Global auth initialization component
function AuthInit() {
  const { login } = useAuthStore();

  useEffect(() => {
    // Check for tokens in URL hash on app load
    const hashParams = new URLSearchParams(window.location.hash.substring(1));
    const token = hashParams.get('token');
    const refreshToken = hashParams.get('refresh_token');

    if (token && refreshToken) {
      // Clear the hash to avoid tokens staying in the URL
      window.history.replaceState(null, '', window.location.pathname);

      // Authenticate with the received tokens
      login(token, refreshToken);
    }
  }, [login]);

  return null; // This component doesn't render anything
}

function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <Router>
        <AuthInit />
        <PageTitle title="appName" />
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          {/* Documentation Routes - No authentication required and no Layout wrapper */}
          <Route path="/docs" element={<DocsPage />} />
          <Route path="/docs/:docId" element={<DocsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsOfServicePage />} />

          {/* Protected Routes */}
          <Route path="/" element={<Layout requireAuth={true}><Outlet /></Layout>}>
            <Route index element={<DashboardPage />} />
            <Route path="videos" element={<VideosPage />} />
            <Route path="videos/:id" element={<VideoDetailPage />} />
            <Route path="shorts" element={<ShortsPage />} />
            <Route path="comments" element={<CommentsPage />} />
            <Route path="blacklisted-words" element={<BlacklistedWordsPage />} />
            <Route path="debug" element={<DebugPage />} />
            <Route path="*" element={<div className="container py-8"><h1>Page Not Found</h1></div>} />
          </Route>
        </Routes>
      </Router>
      <Toaster position="top-right" />
    </ThemeProvider>
  );
}

export default App;
