import * as Select from '@radix-ui/react-select';
import * as Switch from '@radix-ui/react-switch';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, LogIn, Moon, Search, Sun } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { signInWithPopup, signOut } from 'firebase/auth';
import { Toaster, toast } from 'sonner';
import { FileCard } from './components/file-card';
import { LanguageTabs } from './components/language-tabs';
import { UploadModal } from './components/upload-modal';
import { auth, googleProvider } from './lib/firebase';
import { fetchFilesByLanguage, uploadFile } from './lib/file-service';
import { useDebouncedValue } from './lib/hooks';
import { languageMeta } from './lib/utils';
import { useUiStore } from './store/ui-store';
import type { FileType, HubFile, UploadPayload } from './types';

const filterOptions: Array<{ label: string; value: FileType | 'all' }> = [
  { label: 'All', value: 'all' },
  { label: 'PDF', value: 'pdf' },
  { label: 'Audio', value: 'audio' },
  { label: 'Video', value: 'video' },
  { label: 'Images', value: 'image' },
  { label: 'Documents', value: 'document' }
];

const sortOptions = ['newest', 'oldest', 'name', 'size'] as const;

type SortKey = (typeof sortOptions)[number];

const allowedAdmins = (import.meta.env.VITE_ADMIN_EMAILS ?? '')
  .split(',')
  .map((item: string) => item.trim())
  .filter(Boolean);

export default function App() {
  const queryClient = useQueryClient();
  const [openUpload, setOpenUpload] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  const { language, setLanguage, query, setQuery, filter, setFilter, sort, setSort, darkMode, setDarkMode, addDownload } = useUiStore();
  const debouncedQuery = useDebouncedValue(query, 300);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => setUserEmail(user?.email ?? null));
    return unsubscribe;
  }, []);

  useEffect(() => {
    const shouldDark = darkMode || window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.classList.toggle('dark', shouldDark);
  }, [darkMode]);

  const isAdmin = !!userEmail && allowedAdmins.includes(userEmail);

  const filesQuery = useInfiniteQuery({
    queryKey: ['files', language],
    queryFn: ({ pageParam }) => fetchFilesByLanguage(language, pageParam),
    initialPageParam: null,
    getNextPageParam: (lastPage) => lastPage.nextCursor
  });

  const uploadMutation = useMutation({
    mutationFn: ({ payload, onProgress }: { payload: UploadPayload; onProgress: (pct: number) => void }) =>
      uploadFile(payload, onProgress),
    onSuccess: async () => {
      toast.success('Upload complete');
      setUploadProgress(0);
      await queryClient.invalidateQueries({ queryKey: ['files', language] });
    },
    onError: () => toast.error('Upload failed. Please check Firebase configuration.')
  });

  const files = useMemo(() => {
    const flat = filesQuery.data?.pages.flatMap((page) => page.files) ?? [];
    return flat
      .filter((file) => {
        const q = debouncedQuery.toLowerCase();
        const inQuery =
          !q ||
          file.name.toLowerCase().includes(q) ||
          file.description?.toLowerCase().includes(q) ||
          file.tags?.some((tag) => tag.toLowerCase().includes(q));
        const inFilter = filter === 'all' || file.type === filter;
        return inQuery && inFilter;
      })
      .sort((a, b) => {
        if (sort === 'newest') return +new Date(b.createdAt) - +new Date(a.createdAt);
        if (sort === 'oldest') return +new Date(a.createdAt) - +new Date(b.createdAt);
        if (sort === 'size') return b.size - a.size;
        return a.name.localeCompare(b.name);
      });
  }, [filesQuery.data, debouncedQuery, filter, sort]);

  const onDownload = (file: HubFile) => {
    toast.message(`Downloading ${file.name}...`);
    addDownload({ id: file.id, name: file.name, downloadedAt: new Date().toISOString() });
    window.open(file.downloadUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-white">
      <div className="pointer-events-none fixed inset-0 bg-[linear-gradient(rgba(124,58,237,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(124,58,237,0.08)_1px,transparent_1px)] bg-[size:24px_24px] dark:bg-[radial-gradient(circle_at_top,rgba(124,58,237,0.25),transparent_60%)]" />
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-8">
        <h1 className="bg-gradient-to-r from-brand-violet to-brand-blue bg-clip-text text-3xl font-bold text-transparent">TriLingual File Hub</h1>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2" aria-label="Dark mode toggle">
            <Sun className="h-4 w-4" />
            <Switch.Root checked={darkMode} onCheckedChange={setDarkMode} className="h-7 w-12 rounded-full bg-white/20 p-1">
              <Switch.Thumb className="block h-5 w-5 rounded-full bg-white transition data-[state=checked]:translate-x-5" />
            </Switch.Root>
            <Moon className="h-4 w-4" />
          </label>
          {isAdmin ? (
            <button onClick={() => signOut(auth)} className="rounded-full border border-white/20 px-4 py-2">Admin Logout</button>
          ) : (
            <button onClick={() => signInWithPopup(auth, googleProvider)} className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2">
              <LogIn className="h-4 w-4" /> Admin Login
            </button>
          )}
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-6xl px-4 pb-16 sm:px-8" dir={languageMeta[language].dir}>
        <LanguageTabs value={language} onChange={setLanguage} />

        <div className="mt-8 rounded-3xl border border-white/20 bg-slate-950/60 p-5 backdrop-blur-xl">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search files by name, description, or tags"
              className="w-full rounded-2xl border border-white/20 bg-slate-900/80 px-10 py-3"
              aria-label="Search files"
            />
          </div>

          <div className="mt-4 flex flex-wrap gap-3">
            {filterOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setFilter(option.value)}
                className={`rounded-full px-4 py-2 ${filter === option.value ? 'bg-gradient-to-r from-brand-violet to-brand-blue' : 'border border-white/20'}`}
              >
                {option.label}
              </button>
            ))}
            <Select.Root value={sort} onValueChange={(value) => setSort(value as SortKey)}>
              <Select.Trigger className="ml-auto inline-flex min-w-40 items-center justify-between rounded-full border border-white/30 px-4 py-2" aria-label="Sort files">
                <Select.Value />
                <Select.Icon><ChevronDown className="h-4 w-4" /></Select.Icon>
              </Select.Trigger>
              <Select.Portal>
                <Select.Content className="overflow-hidden rounded-2xl border border-white/20 bg-slate-900 p-1">
                  <Select.Viewport>
                    {sortOptions.map((item) => (
                      <Select.Item key={item} value={item} className="relative flex cursor-pointer items-center rounded-lg px-8 py-2 text-sm capitalize outline-none hover:bg-white/10">
                        <Select.ItemText>{item}</Select.ItemText>
                        <Select.ItemIndicator className="absolute left-2"><Check className="h-4 w-4" /></Select.ItemIndicator>
                      </Select.Item>
                    ))}
                  </Select.Viewport>
                </Select.Content>
              </Select.Portal>
            </Select.Root>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={language}
            initial={{ opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -28 }}
            transition={{ duration: 0.3 }}
            className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filesQuery.isLoading
              ? Array.from({ length: 6 }).map((_, idx) => (
                  <div key={idx} className="h-52 animate-pulse rounded-3xl border border-white/20 bg-white/10" />
                ))
              : files.map((file) => <FileCard key={file.id} file={file} onDownload={onDownload} />)}
          </motion.div>
        </AnimatePresence>
        {!filesQuery.isLoading && files.length === 0 ? <p className="mt-20 text-center text-4xl text-slate-400">No files found</p> : null}

        {filesQuery.hasNextPage && (
          <button onClick={() => filesQuery.fetchNextPage()} className="mx-auto mt-10 block rounded-xl border border-white/20 px-4 py-2">
            Load more
          </button>
        )}
      </section>

      {isAdmin && (
        <UploadModal
          open={openUpload}
          onOpenChange={setOpenUpload}
          progress={uploadProgress}
          disabled={uploadMutation.isPending}
          onUpload={(payload) => uploadMutation.mutateAsync({ payload, onProgress: setUploadProgress })}
        />
      )}
      <Toaster richColors position="bottom-right" />
    </main>
  );
}
