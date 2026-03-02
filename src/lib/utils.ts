import { formatDistanceToNow } from 'date-fns';
import type { FileType, Language } from '../types';

export const languageMeta: Record<Language, { label: string; flag: string; badge: string; dir: 'rtl' | 'ltr' }> = {
  ar: { label: 'العربية', flag: '🇪🇬', badge: 'AR', dir: 'rtl' },
  en: { label: 'English', flag: '🇬🇧', badge: 'EN', dir: 'ltr' },
  fr: { label: 'Français', flag: '🇫🇷', badge: 'FR', dir: 'ltr' }
};

export const fileTypeFromName = (name: string): FileType => {
  const ext = name.split('.').pop()?.toLowerCase();
  if (!ext) return 'document';
  if (ext === 'pdf') return 'pdf';
  if (['mp3', 'wav', 'ogg'].includes(ext)) return 'audio';
  if (['mp4', 'mov', 'mkv', 'webm'].includes(ext)) return 'video';
  if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(ext)) return 'image';
  return 'document';
};

export const bytesToSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(2)} MB`;
};

export const relativeDate = (isoDate: string) => formatDistanceToNow(new Date(isoDate), { addSuffix: true });
