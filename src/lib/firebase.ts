import { initializeApp, getApps } from 'firebase/app';
import type { FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import type { Auth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import type { Firestore } from 'firebase/firestore';
import type { UserRole } from '../types/ssokdok';

// ========================================================
// Firebase 초기화 모듈 (Authentication + Firestore 전용, Storage 미사용)
// 환경 변수가 비어 있어도 앱이 죽지 않도록 방어적으로 초기화합니다.
// ========================================================

const envConfig = {
  apiKey: (import.meta.env.VITE_FIREBASE_API_KEY as string | undefined)?.trim() || '',
  authDomain: (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined)?.trim() || '',
  projectId: (import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined)?.trim() || '',
  storageBucket: (import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined)?.trim() || '',
  messagingSenderId:
    (import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined)?.trim() || '',
  appId: (import.meta.env.VITE_FIREBASE_APP_ID as string | undefined)?.trim() || '',
};

const REQUIRED_ENV_MAP: { key: string; value: string }[] = [
  { key: 'VITE_FIREBASE_API_KEY', value: envConfig.apiKey },
  { key: 'VITE_FIREBASE_AUTH_DOMAIN', value: envConfig.authDomain },
  { key: 'VITE_FIREBASE_PROJECT_ID', value: envConfig.projectId },
  { key: 'VITE_FIREBASE_APP_ID', value: envConfig.appId },
];

export const missingFirebaseEnvKeys: string[] = REQUIRED_ENV_MAP.filter(
  (item) => !item.value
).map((item) => item.key);

export const isFirebaseConfigured: boolean = missingFirebaseEnvKeys.length === 0;

let firebaseApp: FirebaseApp | null = null;
let firebaseAuth: Auth | null = null;
let firestoreDb: Firestore | null = null;
let googleProvider: GoogleAuthProvider | null = null;

if (isFirebaseConfigured) {
  try {
    firebaseApp = getApps().length > 0 ? getApps()[0] : initializeApp(envConfig);
    firebaseAuth = getAuth(firebaseApp);
    firestoreDb = getFirestore(firebaseApp);
    googleProvider = new GoogleAuthProvider();
    googleProvider.setCustomParameters({ prompt: 'select_account' });
  } catch (error) {
    console.warn('[쏙독 Firebase] 초기화 오류 (로컬 모드로 대체 실행):', error);
    firebaseApp = null;
    firebaseAuth = null;
    firestoreDb = null;
    googleProvider = null;
  }
}

export { firebaseApp, firebaseAuth, firestoreDb, googleProvider };

// VITE_TEACHER_EMAILS 파싱 헬퍼 (쉼표 구분, 소문자 정규화)
export function getAllowedTeacherEmails(): string[] {
  const raw = (import.meta.env.VITE_TEACHER_EMAILS as string | undefined) || '';
  return raw
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

// 이메일 기반 교사/학생 역할(role) 판별
export function resolveUserRoleByEmail(email?: string | null): UserRole {
  if (!email) return 'student';
  const normalized = email.trim().toLowerCase();
  const allowedTeachers = getAllowedTeacherEmails();
  return allowedTeachers.includes(normalized) ? 'teacher' : 'student';
}

