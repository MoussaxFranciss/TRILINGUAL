# TriLingual File Hub

Modern glassmorphism file-sharing hub where admins upload and visitors browse/download language variants (Arabic, English, French).

## Tech Stack
- React 18 + Vite + TypeScript
- Tailwind CSS + Framer Motion
- Radix UI primitives
- Zustand + TanStack Query
- Firebase Auth + Firestore + Storage
- PWA via vite-plugin-pwa

## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy env file and fill Firebase credentials:
   ```bash
   cp .env.example .env
   ```
3. In Firebase:
   - Enable **Google Sign-In** in Authentication.
   - Create Firestore collection `files`.
   - Create Storage bucket and configure rules for authenticated uploads.
   - Add admin emails to `VITE_ADMIN_EMAILS` comma-separated.
4. Run app:
   ```bash
   npm run dev
   ```

## Firestore schema (`files`)
```ts
{
  name: string;
  size: number;
  type: 'pdf' | 'audio' | 'video' | 'image' | 'document';
  language: 'ar' | 'en' | 'fr';
  description: string;
  tags: string[];
  downloadUrl: string;
  createdAt: string;
  createdAtServer: Timestamp;
}
```

## Security rules (example)
### Firestore
```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /files/{doc} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.token.email in ['admin@example.com'];
    }
  }
}
```

### Storage
```js
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /uploads/{lang}/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

## Build
```bash
npm run build
```
