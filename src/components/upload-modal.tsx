import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, Plus, UploadCloud, X } from 'lucide-react';
import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import type { Language } from '../types';
import { languageMeta } from '../lib/utils';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpload: (payload: { file: File; language: Language; description?: string; tags?: string[] }) => Promise<void>;
  progress: number;
  disabled: boolean;
}

export function UploadModal({ open, onOpenChange, onUpload, progress, disabled }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [language, setLanguage] = useState<Language>('en');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');

  const onDrop = useCallback((accepted: File[]) => setFile(accepted[0] ?? null), []);
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, multiple: false });

  const submit = async () => {
    if (!file) return;
    await onUpload({
      file,
      language,
      description,
      tags: tags.split(',').map((item) => item.trim()).filter(Boolean)
    });
    setFile(null);
    setDescription('');
    setTags('');
    onOpenChange(false);
  };

  return (
    <>
      <button
        onClick={() => onOpenChange(true)}
        aria-label="Open upload panel"
        className="fixed bottom-6 right-6 z-20 rounded-full bg-gradient-to-r from-brand-violet to-brand-blue p-4 shadow-2xl transition duration-300 hover:scale-105"
      >
        <Plus className="h-6 w-6" />
      </button>
      <Dialog.Root open={open} onOpenChange={onOpenChange}>
        <AnimatePresence>
          {open && (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild>
                <motion.div className="fixed inset-0 z-30 bg-black/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
              </Dialog.Overlay>
              <Dialog.Content asChild>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  className="fixed left-1/2 top-1/2 z-40 w-[92vw] max-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-white/20 bg-slate-950/95 p-6 backdrop-blur-xl"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <Dialog.Title className="text-xl font-semibold">Upload new file</Dialog.Title>
                    <Dialog.Close className="rounded-full p-2 hover:bg-white/10"><X /></Dialog.Close>
                  </div>
                  <div
                    {...getRootProps()}
                    className={`rounded-2xl border-2 border-dashed p-8 text-center transition ${isDragActive ? 'border-brand-blue bg-brand-blue/10' : 'border-white/30'}`}
                  >
                    <input {...getInputProps()} aria-label="File upload dropzone" />
                    <UploadCloud className="mx-auto mb-3 h-7 w-7" />
                    <p>{file ? file.name : 'Drag & drop a file, or click to select'}</p>
                  </div>
                  <div className="mt-5 grid gap-4 sm:grid-cols-3">
                    {(Object.keys(languageMeta) as Language[]).map((lang) => (
                      <label key={lang} className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/20 p-3">
                        <input type="radio" checked={language === lang} onChange={() => setLanguage(lang)} />
                        <span>{languageMeta[lang].flag} {languageMeta[lang].label}</span>
                      </label>
                    ))}
                  </div>
                  <textarea
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    placeholder="Description (optional)"
                    className="mt-4 w-full rounded-2xl border border-white/20 bg-transparent p-3"
                  />
                  <input
                    value={tags}
                    onChange={(event) => setTags(event.target.value)}
                    placeholder="Tags separated by commas"
                    className="mt-4 w-full rounded-2xl border border-white/20 bg-transparent p-3"
                  />
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                    <div
                      style={{ width: `${progress}%` }}
                      className="h-full bg-gradient-to-r from-brand-violet via-white/80 to-brand-blue bg-[length:200%_100%] animate-shimmer"
                    />
                  </div>
                  <button
                    onClick={submit}
                    disabled={!file || disabled}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-violet to-brand-blue px-4 py-2 font-medium disabled:opacity-50"
                  >
                    {disabled ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    Upload file
                  </button>
                </motion.div>
              </Dialog.Content>
            </Dialog.Portal>
          )}
        </AnimatePresence>
      </Dialog.Root>
    </>
  );
}
