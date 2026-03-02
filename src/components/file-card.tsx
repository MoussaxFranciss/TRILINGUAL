import { Download, FileAudio, FileImage, FileText, FileVideo2, QrCode, Share2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { bytesToSize, languageMeta, relativeDate } from '../lib/utils';
import type { HubFile } from '../types';

interface Props {
  file: HubFile;
  onDownload: (file: HubFile) => void;
}

const icons = {
  pdf: FileText,
  audio: FileAudio,
  video: FileVideo2,
  image: FileImage,
  document: FileText
};

export function FileCard({ file, onDownload }: Props) {
  const Icon = icons[file.type];

  const onShare = async () => {
    if (!navigator.share) return;
    await navigator.share({ title: file.name, url: file.downloadUrl });
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02, y: -2 }}
      transition={{ duration: 0.3, ease: [0.25, 0.8, 0.25, 1] }}
      className="rounded-3xl border border-white/20 bg-white/10 p-5 shadow-glass backdrop-blur-xl"
      aria-label={`${file.name} file card`}
    >
      <div className="mb-4 flex items-center justify-between">
        <Icon className="h-8 w-8 text-brand-blue" aria-hidden="true" />
        <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">{languageMeta[file.language].badge}</span>
      </div>
      <h3 className="truncate text-lg font-semibold">{file.name}</h3>
      <p className="mt-2 text-sm text-slate-300">{bytesToSize(file.size)} • {relativeDate(file.createdAt)}</p>
      {file.description && <p className="mt-3 line-clamp-2 text-sm text-slate-300">{file.description}</p>}
      <div className="mt-4 flex items-center gap-2">
        <button
          onClick={() => onDownload(file)}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-violet to-brand-blue px-4 py-2 font-medium transition duration-300 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          aria-label={`Download ${file.name}`}
        >
          <Download className="h-4 w-4" /> Download
        </button>
        <button onClick={onShare} className="rounded-xl border border-white/20 p-2" aria-label={`Share ${file.name}`}>
          <Share2 className="h-4 w-4" />
        </button>
        <button className="rounded-xl border border-white/20 p-2" aria-label={`Open QR for ${file.name}`}>
          <QrCode className="h-4 w-4" />
        </button>
      </div>
    </motion.article>
  );
}
