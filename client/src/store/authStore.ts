import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authAPI, videosAPI } from '../lib/api';

export interface User {
  id: string;
  email: string;
  name: string;
  picture: string;
  // New fields from Google OAuth
  youtube_channel_id?: string;
  channel_id?: string;
  given_name?: string;
  family_name?: string;
  locale?: string;
  verified_email?: boolean;
}

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  error: string | null;
  refreshToken: string | null;
  login: (token?: string, refreshToken?: string) => Promise<void>;
  logout: () => void;
  updateToken: (token: string, refreshToken: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      user: null,
      error: null,
      refreshToken: null,
      login: async (token?: string, refreshToken?: string) => {
        try {
          // For login with Google OAuth redirect
          if (!token && !refreshToken) {
            window.location.href = authAPI.login();
            return;
          }

          if (token) {
            localStorage.setItem('token', token);
          }
          
          if (refreshToken) {
            localStorage.setItem('refresh_token', refreshToken);
            set({ refreshToken });
          }
          
          // Use the correct API endpoint defined in authAPI
          const response = await authAPI.getUser();
          set({ 
            isAuthenticated: true, 
            user: response.data,
            error: null
          });
          
          // Process all videos and comments after successful login
          try {
            await videosAPI.processAllVideos();
            console.log('Started processing all videos and comments');
          } catch (error) {
            console.error('Failed to start processing videos:', error);
            // Continue even if this fails - it's not critical for the login flow
          }
        } catch (error) {
          console.error('Login error:', error);
          set({ 
            isAuthenticated: false, 
            user: null,
            error: error instanceof Error ? error.message : 'Login failed'
          });
          localStorage.removeItem('token');
          localStorage.removeItem('refresh_token');
        }
      },
      logout: () => {
        // Try to revoke the refresh token on the server
        const refreshToken = localStorage.getItem('refresh_token');
        if (refreshToken) {
          authAPI.logout(refreshToken).catch(err => {
            console.error('Error during logout:', err);
          });
        }
        
        localStorage.removeItem('token');
        localStorage.removeItem('refresh_token');
        set({ isAuthenticated: false, user: null, error: null, refreshToken: null });
      },
      updateToken: (token: string, refreshToken: string) => {
        localStorage.setItem('token', token);
        localStorage.setItem('refresh_token', refreshToken);
        set({ refreshToken });
      },
    }),
    {
      name: 'auth-storage',
    }
  )
);

// Helper function to get the current refresh token
export const getRefreshToken = (): string | null => {
  return localStorage.getItem('refresh_token');
};