import { create } from 'zustand';
import { metadataAPI } from '../lib/api';

interface MetadataState {
  appName: string;
  appDescription: string;
  appIcon: string;
  appAuthor: string;
  appWebsite: string;
  appRepository: string;
  version: string;
  commitHash: string;
  buildTime: string;
  goVersion: string;
  os: string;
  arch: string;
  isLoading: boolean;
  error: string | null;
  fetchMetadata: () => Promise<void>;
}

export const useMetadataStore = create<MetadataState>((set) => ({
  appName: '',
  appDescription: '',
  appIcon: '',
  appAuthor: '',
  appWebsite: '',
  appRepository: '',
  version: '',
  commitHash: '',
  buildTime: '',
  goVersion: '',
  os: '',
  arch: '',
  isLoading: false,
  error: null,
  fetchMetadata: async () => {
    try {
      set({ isLoading: true, error: null });
      const metadata = await metadataAPI.getMetadata();
      set({ ...metadata, isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to fetch metadata'
      });
    }
  },
}));
