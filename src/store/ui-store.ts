import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { FileType, Language } from '../types';

type SortKey = 'newest' | 'oldest' | 'name' | 'size';

interface DownloadItem {
  id: string;
  name: string;
  downloadedAt: string;
}

interface UiState {
  language: Language;
  query: string;
  filter: FileType | 'all';
  sort: SortKey;
  darkMode: boolean;
  downloadHistory: DownloadItem[];
  setLanguage: (language: Language) => void;
  setQuery: (query: string) => void;
  setFilter: (filter: FileType | 'all') => void;
  setSort: (sort: SortKey) => void;
  setDarkMode: (darkMode: boolean) => void;
  addDownload: (item: DownloadItem) => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      language: 'en',
      query: '',
      filter: 'all',
      sort: 'newest',
      darkMode: false,
      downloadHistory: [],
      setLanguage: (language) => set({ language }),
      setQuery: (query) => set({ query }),
      setFilter: (filter) => set({ filter }),
      setSort: (sort) => set({ sort }),
      setDarkMode: (darkMode) => set({ darkMode }),
      addDownload: (item) =>
        set((state) => ({ downloadHistory: [item, ...state.downloadHistory].slice(0, 50) }))
    }),
    { name: 'trilingual-ui' }
  )
);
