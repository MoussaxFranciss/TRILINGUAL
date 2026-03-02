import {
  addDoc,
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  startAfter,
  where,
  type DocumentData,
  type QueryDocumentSnapshot
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { firestore, storage } from './firebase';
import { fileTypeFromName } from './utils';
import type { HubFile, Language, UploadPayload } from '../types';

const filesCollection = collection(firestore, 'files');

const parseFile = (doc: QueryDocumentSnapshot<DocumentData>): HubFile => {
  const data = doc.data();
  return {
    id: doc.id,
    name: data.name,
    size: data.size,
    createdAt: data.createdAt ?? new Date().toISOString(),
    type: data.type,
    language: data.language,
    description: data.description,
    tags: data.tags,
    downloadUrl: data.downloadUrl
  };
};

export const fetchFilesByLanguage = async (
  language: Language,
  cursor?: QueryDocumentSnapshot<DocumentData> | null
) => {
  const constraints = [where('language', '==', language), orderBy('createdAt', 'desc'), limit(20)] as const;
  const q = cursor ? query(filesCollection, ...constraints, startAfter(cursor)) : query(filesCollection, ...constraints);
  const snapshot = await getDocs(q);

  return {
    files: snapshot.docs.map(parseFile),
    nextCursor: snapshot.docs.length ? snapshot.docs[snapshot.docs.length - 1] : null
  };
};

export const uploadFile = async (
  payload: UploadPayload,
  onProgress: (pct: number) => void
): Promise<void> => {
  const storagePath = `uploads/${payload.language}/${Date.now()}-${payload.file.name}`;
  const storageRef = ref(storage, storagePath);

  await new Promise<void>((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, payload.file);
    task.on(
      'state_changed',
      (snapshot) => {
        const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
        onProgress(pct);
      },
      reject,
      async () => {
        try {
          const downloadUrl = await getDownloadURL(task.snapshot.ref);
          await addDoc(filesCollection, {
            name: payload.file.name,
            size: payload.file.size,
            type: fileTypeFromName(payload.file.name),
            language: payload.language,
            description: payload.description ?? '',
            tags: payload.tags ?? [],
            downloadUrl,
            createdAt: new Date().toISOString(),
            createdAtServer: serverTimestamp()
          });
          resolve();
        } catch (error) {
          reject(error);
        }
      }
    );
  });
};
