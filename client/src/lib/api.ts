import { useAuthStore } from '../store/authStore';

// Get API URL from configuration file or fallback to environment variable
let API_URL: string;

async function initializeAPIURL() {
    try {
        const response = await fetch('/api/config.json');
        if (!response.ok) {
            throw new Error(`Failed to fetch api/config.json: ${response.status}`);
        }
        const config = await response.json();
        if (typeof config.apiUrl !== 'string') {
            throw new Error('Invalid apiUrl in api/config.json');
        }
        API_URL = config.apiUrl;
    } catch (error: unknown) {
        if (error instanceof Error) {
            console.warn(`Config load failed: ${error.message}`);
        } else {
            console.warn('Failed to load api/config.json');
        }
        // Fall back to environment variable or default
        API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';
    }
}

// Initialize API URL
await initializeAPIURL();

// Add debug logging for authentication
const logAuthStatus = () => {
    const token = localStorage.getItem('token');
    console.log(`API Call - Token exists: ${!!token}`);
    if (token) {
        // Only log the first few characters for security
        console.log(`Token prefix: ${token.substring(0, 10)}...`);
    }
};

// Refresh token function
const refreshToken = async (): Promise<boolean> => {
    try {
        console.log('Attempting to refresh token');
        const storedRefreshToken = localStorage.getItem('refresh_token');

        if (!storedRefreshToken) {
            console.error('No refresh token available');
            return false;
        }

        const response = await fetch(`${API_URL}/api/auth/refresh`, {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ refresh_token: storedRefreshToken })
        });

        if (!response.ok) {
            console.error('Token refresh failed');
            return false;
        }

        const data = await response.json();
        if (data.token && data.refresh_token) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('refresh_token', data.refresh_token);

            // Update the auth store with the new tokens
            if (useAuthStore && typeof useAuthStore.getState().updateToken === 'function') {
                useAuthStore.getState().updateToken(data.token, data.refresh_token);
            }

            console.log('Token refreshed successfully');
            return true;
        }

        return false;
    } catch (e) {
        console.error('Error refreshing token:', e);
        return false;
    }
};

// Helper function to handle fetch responses
const handleResponse = async (response: Response) => {
    // Check if the response status is in the 200-299 range
    if (!response.ok) {
        // Handle 401 unauthorized errors
        if (response.status === 401) {
            console.error('401 Unauthorized response from API');

            // Try to refresh token before logging out
            if (await refreshToken()) {
                // Retry the original request with the new token
                return null; // Signal to retry the request
            } else {
                // If refresh failed, proceed with logout
                handleLogout();
            }
        }

        // Try to parse error message from response
        let errorMessage = `API error: ${response.status} ${response.statusText}`;
        try {
            const errorData = await response.json();
            errorMessage = errorData?.error || errorMessage;

            // Check for expired token message
            if (errorMessage.toLowerCase().includes('token is expired') ||
                errorMessage.toLowerCase().includes('expired token')) {
                console.log('Token expired, attempting to refresh');

                // Try to refresh token before logging out
                if (await refreshToken()) {
                    // Retry the original request with the new token
                    return null; // Signal to retry the request
                } else {
                    // If refresh failed, proceed with logout
                    console.error('Token refresh failed, logging out');
                    handleLogout();
                }
            }
        } catch (e) {
            // Ignore JSON parsing errors
        }

        throw new Error(errorMessage);
    }

    // Parse JSON response
    try {
        const data = await response.json();

        // Check if the response indicates token expired
        if (data?.error && typeof data.error === 'string' &&
            (data.error.toLowerCase().includes('token is expired') ||
                data.error.toLowerCase().includes('expired token'))) {
            console.log('Token expired, attempting to refresh');

            // Try to refresh token before logging out
            if (await refreshToken()) {
                // Signal to retry the original request with the new token
                return null;
            } else {
                console.error('Token refresh failed, logging out');
                handleLogout();
                throw new Error(data.error);
            }
        }

        // Ensure data.data is always an array if it should be
        if (data && typeof data.data !== 'undefined' && data.data === null) {
            data.data = [];
        }

        return data;
    } catch (e) {
        console.error('Failed to parse JSON response', e);
        throw new Error('Invalid response format');
    }
};

// Handle logout with proper store update
const handleLogout = () => {
    useAuthStore.getState().logout();

    // Additional redirect if needed - the logout function should handle token removal
    if (window.location.pathname !== '/login') {
        window.location.href = '/login';
    }
};

// Add authentication token to request headers
const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    const headers: Record<string, string> = {
        'Content-Type': 'application/json'
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
        logAuthStatus(); // Log token status for debugging
    } else {
        console.warn('No token available for API request');
    }

    return headers;
};

// API client methods
const api = {
    get: async <T = any>(endpoint: string): Promise<T> => {
        try {
            console.log(`Making GET request to ${endpoint}`);
            const response = await fetch(`${API_URL}${endpoint}`, {
                method: 'GET',
                headers: getAuthHeaders(),
                credentials: 'include'
            });
            const result = await handleResponse(response);
            // If result is null, it means we should retry with the new token
            if (result === null) {
                return api.get<T>(endpoint);
            }
            return result as T;
        } catch (error) {
            console.error(`GET ${endpoint} failed:`, error);
            throw error;
        }
    },

    post: async <T = any>(endpoint: string, data?: any): Promise<T> => {
        try {
            console.log(`Making POST request to ${endpoint}`);
            const response = await fetch(`${API_URL}${endpoint}`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: data ? JSON.stringify(data) : undefined,
                credentials: 'include'
            });
            const result = await handleResponse(response);
            // If result is null, it means we should retry with the new token
            if (result === null) {
                return api.post<T>(endpoint, data);
            }
            return result as T;
        } catch (error) {
            console.error(`POST ${endpoint} failed:`, error);
            throw error;
        }
    },

    put: async <T = any>(endpoint: string, data: any): Promise<T> => {
        try {
            const response = await fetch(`${API_URL}${endpoint}`, {
                method: 'PUT',
                headers: getAuthHeaders(),
                body: JSON.stringify(data),
                credentials: 'include'
            });
            const result = await handleResponse(response);
            // If result is null, it means we should retry with the new token
            if (result === null) {
                return api.put<T>(endpoint, data);
            }
            return result as T;
        } catch (error) {
            console.error(`PUT ${endpoint} failed:`, error);
            throw error;
        }
    },

    delete: async <T = any>(endpoint: string): Promise<T> => {
        try {
            const response = await fetch(`${API_URL}${endpoint}`, {
                method: 'DELETE',
                headers: getAuthHeaders(),
                credentials: 'include'
            });
            const result = await handleResponse(response);
            // If result is null, it means we should retry with the new token
            if (result === null) {
                return api.delete<T>(endpoint);
            }
            return result as T;
        } catch (error) {
            console.error(`DELETE ${endpoint} failed:`, error);
            throw error;
        }
    }
};

// Auth API
export const authAPI = {
    login: () => `${API_URL}/api/auth/google/login`,
    getUser: () => api.get('/api/auth/user'),
    logout: (refreshToken?: string) => refreshToken
        ? api.post('/api/auth/logout', { refresh_token: refreshToken })
        : api.get('/api/auth/logout'),
    refresh: (refreshToken: string) => api.post('/api/auth/refresh', { refresh_token: refreshToken }),
};

// Metadata API
export const metadataAPI = {
    getMetadata: () => api.get('/api/metadata'),
};

// Videos API
export const videosAPI = {
    getVideos: (pageToken = '', maxResults = 10) =>
        api.get(`/api/videos?pageToken=${pageToken}&maxResults=${maxResults}`),
    getShorts: (pageToken = '', maxResults = 10) =>
        api.get(`/api/shorts?pageToken=${pageToken}&maxResults=${maxResults}`),
    getVideoDetails: (id: string) =>
        api.get(`/api/videos/${id}`),
    getStatistics: () =>
        api.get('/api/statistics'),
    processAllVideos: () =>
        api.post('/api/videos/process-all'),
};

// Blacklisted Words API
export const blacklistedWordsAPI = {
    getBlacklistedWords: (page = 1, word = '', limit = 20) =>
        api.get(`/api/blacklisted-words?page=${page}&word=${word}&page_size=${limit}`),
    getAllBlacklistedWords: (limit = 1000) =>
        api.get(`/api/blacklisted-words?page=1&page_size=${limit}`),
    addBlacklistedWord: (word: string, description: string) =>
        api.post('/api/blacklisted-words', { word, description }),
    deleteBlacklistedWord: (id: number) =>
        api.delete(`/api/blacklisted-words/${id}`),
};

// Comments API
export const commentsAPI = {
    getComments: (videoId: string, pageToken = '', maxResults = 20) =>
        api.get(`/api/videos/${videoId}/comments?pageToken=${pageToken}&maxResults=${maxResults}`),
    addComment: (videoId: string, text: string) =>
        api.post(`/api/videos/${videoId}/comments`, { text }),
    updateComment: (commentId: string, text: string) =>
        api.put(`/api/comments/${commentId}`, { text }),
    deleteComment: (commentId: string) =>
        api.delete(`/api/comments/${commentId}`),
    replyToComment: (commentId: string, text: string) =>
        api.post(`/api/comments/${commentId}/reply`, { text }),
    reportComment: (commentId: string) =>
        api.post(`/api/comments/${commentId}/report`),
    getCommentReplies: (commentId: string, pageToken = '', maxResults = 20) =>
        api.get(`/api/comments/${commentId}/replies?pageToken=${pageToken}&maxResults=${maxResults}`),
    getChannels: () =>
        api.get('/api/channels'),
    getVideos: (channelId: string = '') =>
        api.get(`/api/videos/by-channel${channelId ? `?channel_id=${channelId}` : ''}`),
    getCommentsList: (options: {
        page?: number,
        pageSize?: number,
        videoId?: string,
        channelId?: string,
        status?: string,
        isSpam?: boolean,
        keyword?: string,
        isStylizedText?: boolean,
        isObfuscatedText?: boolean,
        isBlacklistedWords?: boolean,
        isSimilar?: boolean,
        startDate?: string,
        endDate?: string
    } = {}) => {
        const {
            page = 1,
            pageSize = 20,
            videoId = '',
            channelId = '',
            status = '',
            isSpam = false,
            keyword = '',
            isStylizedText = false,
            isObfuscatedText = false,
            isBlacklistedWords = false,
            isSimilar = false,
            startDate = '',
            endDate = ''
        } = options;

        const params = new URLSearchParams({
            page: page.toString(),
            page_size: pageSize.toString(),
        });

        if (videoId) {
            params.append('video_id', videoId);
        }

        if (channelId) {
            params.append('channel_id', channelId);
        }

        if (status) {
            params.append('moderation_status', status);
        }

        if (isSpam) {
            params.append('is_spam', 'true');
        }

        if (keyword) {
            params.append('keyword', keyword);
        }

        if (isStylizedText) {
            params.append('is_stylized_text', 'true');
        }

        if (isObfuscatedText) {
            params.append('is_obfuscated_text', 'true');
        }

        if (isBlacklistedWords) {
            params.append('is_blacklisted_words', 'true');
        }

        if (isSimilar) {
            params.append('is_similar', 'true');
        }

        if (startDate) {
            params.append('start_date', startDate);
        }

        if (endDate) {
            params.append('end_date', endDate);
        }

        return api.get(`/api/comments?${params.toString()}`);
    },
    getModeratedComments: (
        page = 1,
        status = 'rejected',
        videoId = '',
        pageSize = 20,
        keyword = '',
        isStylizedText = false,
        isObfuscatedText = false,
        isBlacklistedWords = false,
        isSimilar = false,
        startDate = '',
        endDate = ''
    ) => {
        return commentsAPI.getCommentsList({
            page,
            pageSize,
            videoId,
            status,
            keyword,
            isStylizedText,
            isObfuscatedText,
            isBlacklistedWords,
            isSimilar,
            startDate,
            endDate
        });
    },
    getSpamComments: (
        page = 1,
        videoId = '',
        pageSize = 20,
        channelId = '',
        keyword = '',
        isStylizedText = false,
        isObfuscatedText = false,
        isBlacklistedWords = false,
        isSimilar = false
    ) => {
        return commentsAPI.getCommentsList({
            page,
            pageSize,
            videoId,
            channelId,
            isSpam: true,
            keyword,
            isStylizedText,
            isObfuscatedText,
            isBlacklistedWords,
            isSimilar
        });
    },
    getAllComments: (
        page = 1,
        videoId = '',
        pageSize = 20,
        channelId = '',
        isSpam = false,
        keyword = '',
        isStylizedText = false,
        isObfuscatedText = false,
        isBlacklistedWords = false,
        isSimilar = false,
        startDate = '',
        endDate = ''
    ) => {
        return commentsAPI.getCommentsList({
            page,
            pageSize,
            videoId,
            channelId,
            isSpam,
            keyword,
            isStylizedText,
            isObfuscatedText,
            isBlacklistedWords,
            isSimilar,
            startDate,
            endDate
        });
    },
    moderateComment: (
        commentId: string,
        reject: boolean,
    ) =>
        api.post(`/api/comments/${commentId}/moderate`, {
            reject,
        }),
    bulkModerateComments: (
        commentIds: string[],
        reject: boolean,
        videoId: string,
        commentDetails: Array<{
            commentId: string;
        }>
    ) =>
        api.post(`/api/comments/bulk-moderate`, {
            comment_ids: commentIds,
            reject,
            video_id: videoId,
            comment_details: commentDetails.map(detail => ({
                comment_id: detail.commentId,
            }))
        }),
};

export default api;
