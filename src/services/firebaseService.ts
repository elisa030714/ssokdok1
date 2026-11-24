import { initializeApp, getApps } from 'firebase/app';
import type { FirebaseApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  query,
  where,
  orderBy,
  limit,
  increment,
} from 'firebase/firestore';
import type { Firestore } from 'firebase/firestore';
import type {
  DebateComment,
  LearningLog,
  StudentProfile,
} from '../types/ssokdok';
import {
  getTodayDateString,
  INITIAL_DEBATE_COMMENTS,
  SAMPLE_DEBATES,
  SAMPLE_STUDENTS,
} from '../data/sampleData';

// ========================================================
// Firebase 초기화 및 Firestore + localStorage 하이브리드 서비스
// 환경 변수(.env)가 비어 있는 로컬/데모 환경에서도 안전하게 동작합니다.
// ========================================================

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

let app: FirebaseApp | null = null;
let db: Firestore | null = null;
let isFirebaseConfigured = false;

try {
  if (
    firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
  ) {
    app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
    db = getFirestore(app);
    isFirebaseConfigured = true;
  }
} catch (error) {
  console.warn('[쏙독 Firebase] 초기화 실패, 로컬 모드로 전환합니다:', error);
  isFirebaseConfigured = false;
  db = null;
}

export function getStorageMode(): 'firebase' | 'local' {
  return isFirebaseConfigured && db ? 'firebase' : 'local';
}

// localStorage 키 상수
const LS_PROFILES_KEY = 'ssokdok_profiles_v1';
const LS_LOGS_KEY = 'ssokdok_logs_v1';
const LS_DEBATE_VOTES_KEY = 'ssokdok_debate_votes_v1';
const LS_DEBATE_COMMENTS_KEY = 'ssokdok_debate_comments_v1';
const LS_USER_VOTED_KEY = 'ssokdok_user_voted_v1';

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocalJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn('[쏙독 LocalStorage] 저장 오류:', err);
  }
}

// 날짜 비교로 Streak 및 일일 XP 초기화 계산
export function normalizeDailyStudentState(profile: StudentProfile): StudentProfile {
  const today = getTodayDateString();
  if (profile.lastActiveDate === today) {
    return profile;
  }

  // 어제 날짜 계산
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(
    yesterday.getDate()
  ).padStart(2, '0')}`;

  // 어제 활동했으면 streak 유지, 그 전이면 초기화(오늘 활동 시 1일부터 다시 시작)
  const nextStreak = profile.lastActiveDate === yStr ? profile.streakDays : 0;

  return {
    ...profile,
    todayXp: 0,
    streakDays: nextStreak,
    lastActiveDate: today,
  };
}

// 학생 프로필 목록 불러오기
export async function fetchStudentProfiles(): Promise<StudentProfile[]> {
  const localProfiles = readLocalJson<StudentProfile[]>(LS_PROFILES_KEY, SAMPLE_STUDENTS);
  if (!db) {
    return localProfiles.map(normalizeDailyStudentState);
  }

  try {
    const snap = await getDocs(collection(db, 'students'));
    if (snap.empty) {
      // 초기 샘플 프로필을 Firestore에 시드
      await Promise.all(
        SAMPLE_STUDENTS.map((s) => setDoc(doc(db!, 'students', s.id), s))
      );
      return SAMPLE_STUDENTS.map(normalizeDailyStudentState);
    }
    const profiles = snap.docs.map((d) => d.data() as StudentProfile);
    return profiles.map(normalizeDailyStudentState);
  } catch (error) {
    console.warn('[쏙독 Firebase] 프로필 조회 실패, 로컬 데이터 사용:', error);
    return localProfiles.map(normalizeDailyStudentState);
  }
}

// 학생 프로필 저장/업데이트
export async function saveStudentProfile(profile: StudentProfile): Promise<void> {
  const profiles = readLocalJson<StudentProfile[]>(LS_PROFILES_KEY, SAMPLE_STUDENTS);
  const idx = profiles.findIndex((p) => p.id === profile.id);
  if (idx >= 0) {
    profiles[idx] = profile;
  } else {
    profiles.push(profile);
  }
  writeLocalJson(LS_PROFILES_KEY, profiles);

  if (db) {
    try {
      await setDoc(doc(db, 'students', profile.id), profile, { merge: true });
    } catch (error) {
      console.warn('[쏙독 Firebase] 프로필 저장 실패:', error);
    }
  }
}

// 학습 로그 조회 (특정 학생 최신 30건)
export async function fetchLearningLogs(studentId: string): Promise<LearningLog[]> {
  const localLogs = readLocalJson<LearningLog[]>(LS_LOGS_KEY, []).filter(
    (l) => l.studentId === studentId
  );

  if (!db) {
    return localLogs.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 30);
  }

  try {
    const q = query(
      collection(db, 'learningLogs'),
      where('studentId', '==', studentId),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<LearningLog, 'id'>) }));
  } catch (error) {
    console.warn('[쏙독 Firebase] 학습 로그 조회 실패, 로컬 데이터 사용:', error);
    return localLogs.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 30);
  }
}

// 학습 활동 완료 기록 및 XP/Streak/배지 자동 갱신
export async function recordLearningActivity(
  student: StudentProfile,
  logInput: Omit<LearningLog, 'id' | 'studentId' | 'createdAt'>
): Promise<{ updatedStudent: StudentProfile; savedLog: LearningLog }> {
  const nowIso = new Date().toISOString();
  const newLog: LearningLog = {
    ...logInput,
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    studentId: student.id,
    createdAt: nowIso,
  };

  // 로컬 로그 저장
  const allLogs = readLocalJson<LearningLog[]>(LS_LOGS_KEY, []);
  allLogs.unshift(newLog);
  writeLocalJson(LS_LOGS_KEY, allLogs.slice(0, 200));

  // 학생 XP, Streak, 완료 목록, 배지 갱신
  const today = getTodayDateString();
  const normalized = normalizeDailyStudentState(student);
  const wasGoalReachedBefore = normalized.todayXp >= normalized.dailyGoalXp;
  const nextTodayXp = normalized.todayXp + logInput.xpEarned;
  const isGoalReachedNow = nextTodayXp >= normalized.dailyGoalXp;

  // 오늘 첫 활동이거나 일일 목표를 처음 달성하면 연속 학습일 +1 (단, 이미 오늘 streak가 반영되지 않은 경우)
  let nextStreak = normalized.streakDays;
  if (normalized.todayXp === 0 && logInput.xpEarned > 0) {
    nextStreak = Math.max(1, normalized.streakDays + 1);
  } else if (!wasGoalReachedBefore && isGoalReachedNow && nextStreak === 0) {
    nextStreak = 1;
  }

  const completedIds = normalized.completedIds.includes(logInput.targetId)
    ? normalized.completedIds
    : [...normalized.completedIds, logInput.targetId];

  const badges = new Set(normalized.badges);
  if (completedIds.length >= 1) badges.add('첫 쏙독 완료');
  if (nextStreak >= 3) badges.add('3일 연속 학습');
  if (nextStreak >= 7) badges.add('7일 연속 학습');
  if (normalized.totalXp + logInput.xpEarned >= 500) badges.add('문해력 마스터 500XP');
  if (logInput.activityType === 'crossword') badges.add('십자말풀이 정복');
  if (logInput.activityType === 'debate') badges.add('꼬마 토론왕');

  const updatedStudent: StudentProfile = {
    ...normalized,
    totalXp: normalized.totalXp + logInput.xpEarned,
    todayXp: nextTodayXp,
    streakDays: nextStreak,
    lastActiveDate: today,
    completedIds,
    badges: Array.from(badges),
  };

  await saveStudentProfile(updatedStudent);

  if (db) {
    try {
      const { id: _unused, ...firestorePayload } = newLog;
      const docRef = await addDoc(collection(db, 'learningLogs'), firestorePayload);
      newLog.id = docRef.id;
    } catch (error) {
      console.warn('[쏙독 Firebase] 학습 로그 저장 실패:', error);
    }
  }

  return { updatedStudent, savedLog: newLog };
}

// 토론 투표 집계 타입
export interface DebateVoteCounts {
  [topicId: string]: { pro: number; con: number };
}

function getDefaultVoteCounts(): DebateVoteCounts {
  const counts: DebateVoteCounts = {};
  for (const t of SAMPLE_DEBATES) {
    counts[t.id] = { pro: t.initialProCount, con: t.initialConCount };
  }
  return counts;
}

export async function fetchDebateData(): Promise<{
  votes: DebateVoteCounts;
  comments: DebateComment[];
  userVotes: Record<string, '찬성' | '반대'>;
}> {
  const localVotes = readLocalJson<DebateVoteCounts>(
    LS_DEBATE_VOTES_KEY,
    getDefaultVoteCounts()
  );
  const localComments = readLocalJson<DebateComment[]>(
    LS_DEBATE_COMMENTS_KEY,
    INITIAL_DEBATE_COMMENTS
  );
  const userVotes = readLocalJson<Record<string, '찬성' | '반대'>>(
    LS_USER_VOTED_KEY,
    {}
  );

  if (!db) {
    return { votes: localVotes, comments: localComments, userVotes };
  }

  try {
    const votesResult = { ...localVotes };
    for (const topic of SAMPLE_DEBATES) {
      const voteDoc = await getDoc(doc(db, 'debateVotes', topic.id));
      if (voteDoc.exists()) {
        const data = voteDoc.data() as { pro?: number; con?: number };
        votesResult[topic.id] = {
          pro: data.pro ?? topic.initialProCount,
          con: data.con ?? topic.initialConCount,
        };
      } else {
        await setDoc(doc(db, 'debateVotes', topic.id), {
          pro: topic.initialProCount,
          con: topic.initialConCount,
        });
      }
    }

    const cmtSnap = await getDocs(
      query(collection(db, 'debateComments'), orderBy('createdAt', 'desc'), limit(50))
    );
    const comments = cmtSnap.empty
      ? localComments
      : cmtSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<DebateComment, 'id'>),
        }));

    return { votes: votesResult, comments, userVotes };
  } catch (error) {
    console.warn('[쏙독 Firebase] 토론 데이터 조회 실패, 로컬 데이터 사용:', error);
    return { votes: localVotes, comments: localComments, userVotes };
  }
}

export async function submitDebateVote(
  topicId: string,
  stance: '찬성' | '반대'
): Promise<{ votes: DebateVoteCounts; userVotes: Record<string, '찬성' | '반대'> }> {
  const votes = readLocalJson<DebateVoteCounts>(
    LS_DEBATE_VOTES_KEY,
    getDefaultVoteCounts()
  );
  const userVotes = readLocalJson<Record<string, '찬성' | '반대'>>(
    LS_USER_VOTED_KEY,
    {}
  );

  const prev = userVotes[topicId];
  if (!votes[topicId]) {
    votes[topicId] = { pro: 0, con: 0 };
  }

  if (prev !== stance) {
    if (prev === '찬성') votes[topicId].pro = Math.max(0, votes[topicId].pro - 1);
    if (prev === '반대') votes[topicId].con = Math.max(0, votes[topicId].con - 1);

    if (stance === '찬성') votes[topicId].pro += 1;
    else votes[topicId].con += 1;

    userVotes[topicId] = stance;
    writeLocalJson(LS_DEBATE_VOTES_KEY, votes);
    writeLocalJson(LS_USER_VOTED_KEY, userVotes);

    if (db) {
      try {
        await setDoc(
          doc(db, 'debateVotes', topicId),
          {
            pro: stance === '찬성' ? increment(1) : increment(prev === '찬성' ? -1 : 0),
            con: stance === '반대' ? increment(1) : increment(prev === '반대' ? -1 : 0),
          },
          { merge: true }
        );
      } catch (error) {
        console.warn('[쏙독 Firebase] 토론 투표 저장 실패:', error);
      }
    }
  }

  return { votes, userVotes };
}

export async function submitDebateComment(
  comment: Omit<DebateComment, 'id' | 'createdAt'>
): Promise<DebateComment> {
  const now = new Date();
  const formatted = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}`;

  const newComment: DebateComment = {
    ...comment,
    id: `cmt-${Date.now()}`,
    createdAt: formatted,
  };

  const comments = readLocalJson<DebateComment[]>(
    LS_DEBATE_COMMENTS_KEY,
    INITIAL_DEBATE_COMMENTS
  );
  comments.unshift(newComment);
  writeLocalJson(LS_DEBATE_COMMENTS_KEY, comments);

  if (db) {
    try {
      const { id: _unused, ...payload } = newComment;
      const docRef = await addDoc(collection(db, 'debateComments'), payload);
      newComment.id = docRef.id;
    } catch (error) {
      console.warn('[쏙독 Firebase] 토론 의견 저장 실패:', error);
    }
  }

  return newComment;
}

export function resetLocalDemoData(): void {
  localStorage.removeItem(LS_PROFILES_KEY);
  localStorage.removeItem(LS_LOGS_KEY);
  localStorage.removeItem(LS_DEBATE_VOTES_KEY);
  localStorage.removeItem(LS_DEBATE_COMMENTS_KEY);
  localStorage.removeItem(LS_USER_VOTED_KEY);
}
