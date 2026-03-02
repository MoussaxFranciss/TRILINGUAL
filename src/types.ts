export type Language = 'ar' | 'en' | 'fr';

export type FileType = 'pdf' | 'audio' | 'video' | 'image' | 'document';

export interface HubFile {
  id: string;
  name: string;
  size: number;
  createdAt: string;
  type: FileType;
  language: Language;
  description?: string;
  tags?: string[];
  downloadUrl: string;
}

export interface UploadPayload {
  file: File;
  language: Language;
  description?: string;
  tags?: string[];
}
