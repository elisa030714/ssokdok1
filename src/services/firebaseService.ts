import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import type { User } from 'firebase/auth';
import {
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
  onSnapshot,
} from 'firebase/firestore';
import {
  firebaseAuth,
  firestoreDb,
  googleProvider,
  isFirebaseConfigured,
  missingFirebaseEnvKeys,
  resolveUserRoleByUid,
} from '../lib/firebase';
import type {
  ActivityType,
  DebateComment,
  FirestoreUserRecord,
  LearningLog,
  LearningStepLabel,
  QuestionAnswerDetail,
  StudentProfile,
  UserRole,
} from '../types/ssokdok';
import {
  getTodayDateString,
  INITIAL_DEBATE_COMMENTS,
  SAMPLE_DEBATES,
  SAMPLE_STUDENTS,
} from '../data/sampleData';

// ========================================================
// Firebase Auth(Google) + Firestore 데이터 서비스 레이어
// - users/{uid}: 로그인 사용자 정보(role 판별) 및 학생 누적 현황 요약
// - learningLogs: 단계별 학습 이력 및 문항별 정오답(answers) 저장
// ========================================================

export function getStorageMode(): 'firebase' | 'local' {
  return isFirebaseConfigured && firestoreDb ? 'firebase' : 'local';
}

export { isFirebaseConfigured, missingFirebaseEnvKeys, resolveUserRoleByUid };

// localStorage 키 상수 (Firebase 미설정 시 방어용 로컬 저장소)
const LS_PROFILES_KEY = 'ssokdok_profiles_v2';
const LS_LOGS_KEY = 'ssokdok_logs_v2';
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

function getYesterdayDateString(): string {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(
    yesterday.getDate()
  ).padStart(2, '0')}`;
}

export function normalizeDailyStudentState(profile: StudentProfile): StudentProfile {
  const today = getTodayDateString();
  if (profile.lastActiveDate === today) {
    return profile;
  }
  const yStr = getYesterdayDateString();
  const nextStreak = profile.lastActiveDate === yStr ? profile.streakDays : 0;

  return {
    ...profile,
    todayXp: 0,
    streakDays: nextStreak,
    lastActiveDate: today,
  };
}

// FirestoreUserRecord <-> StudentProfile 변환 헬퍼
export function userRecordToStudentProfile(record: FirestoreUserRecord): StudentProfile {
  return {
    id: record.uid,
    name: record.displayName || '쏙독 학생',
    grade: record.grade || '5학년(표준)',
    avatarEmoji: record.avatarEmoji || '🦊',
    interests:
      record.interests && record.interests.length > 0
        ? record.interests
        : ['과학·기술', '문학·인문'],
    totalXp: record.xp ?? 0,
    todayXp: record.todayXp ?? 0,
    dailyGoalXp: record.dailyGoalXp ?? 50,
    streakDays: record.streak ?? 0,
    lastActiveDate: record.lastStudiedDate || getTodayDateString(),
    completedIds: record.completedIds || [],
    completedPassageIds: record.completedPassageIds || [],
    completedPassagesCount: record.completedPassagesCount ?? 0,
    averageAccuracy: record.averageAccuracy ?? 0,
    quizAttemptCount: record.quizAttemptCount ?? 0,
    quizScoreSum: record.quizScoreSum ?? 0,
    badges: record.badges || ['첫 출석 환영'],
    email: record.email,
    photoURL: record.photoURL,
    role: record.role,
    isGoogleUser: true,
  };
}

export function studentProfileToUserRecord(
  profile: StudentProfile,
  roleOverride?: UserRole
): FirestoreUserRecord {
  const completedPassageIds =
    profile.completedPassageIds ||
    profile.completedIds.filter((id) => id.startsWith('passage-') || id.startsWith('ai-'));
  return {
    uid: profile.id,
    email: profile.email || '',
    displayName: profile.name,
    photoURL: profile.photoURL || '',
    role: roleOverride || profile.role || resolveUserRoleByUid(profile.id),
    lastLoginAt: new Date().toISOString(),
    xp: profile.totalXp,
    todayXp: profile.todayXp,
    dailyGoalXp: profile.dailyGoalXp,
    streak: profile.streakDays,
    lastStudiedDate: profile.lastActiveDate || '',
    completedPassagesCount: profile.completedPassagesCount ?? completedPassageIds.length,
    completedActivitiesCount: profile.completedIds.length,
    completedIds: profile.completedIds,
    completedPassageIds,
    averageAccuracy: profile.averageAccuracy ?? 0,
    quizAttemptCount: profile.quizAttemptCount ?? 0,
    quizScoreSum: profile.quizScoreSum ?? 0,
    grade: profile.grade,
    avatarEmoji: profile.avatarEmoji,
    interests: profile.interests,
    badges: profile.badges,
  };
}

// 로그인한 Firebase User를 Firestore users/{uid}에 저장·갱신 (UID 기반 교사/학생 분기)
export async function upsertAuthenticatedUser(firebaseUser: User): Promise<{
  profile: StudentProfile;
  role: UserRole;
}> {
  const role = resolveUserRoleByUid(firebaseUser.uid);
  const nowIso = new Date().toISOString();
  const today = getTodayDateString();

  if (!firestoreDb) {
    const fallbackProfile: StudentProfile = {
      id: firebaseUser.uid,
      name: firebaseUser.displayName || '쏙독 사용자',
      grade: '5학년(표준)',
      avatarEmoji: role === 'teacher' ? '👩‍🏫' : '🐶',
      interests: ['과학·기술', '문학·인문'],
      totalXp: 0,
      todayXp: 0,
      dailyGoalXp: 50,
      streakDays: 0,
      lastActiveDate: today,
      completedIds: [],
      completedPassageIds: [],
      completedPassagesCount: 0,
      averageAccuracy: 0,
      quizAttemptCount: 0,
      quizScoreSum: 0,
      badges: ['첫 출석 환영'],
      email: firebaseUser.email || '',
      photoURL: firebaseUser.photoURL || '',
      role,
      isGoogleUser: true,
    };
    return { profile: fallbackProfile, role };
  }

  const userDocRef = doc(firestoreDb, 'users', firebaseUser.uid);
  const snap = await getDoc(userDocRef);

  if (snap.exists()) {
    const existing = snap.data() as Partial<FirestoreUserRecord>;
    const lastStudied = existing.lastStudiedDate || '';
    const isSameDay = lastStudied === today;
    const isConsecutive = lastStudied === getYesterdayDateString();

    const mergedRecord: FirestoreUserRecord = {
      uid: firebaseUser.uid,
      email: firebaseUser.email || existing.email || '',
      displayName: firebaseUser.displayName || existing.displayName || '쏙독 사용자',
      photoURL: firebaseUser.photoURL || existing.photoURL || '',
      role,
      lastLoginAt: nowIso,
      xp: existing.xp ?? 0,
      todayXp: isSameDay ? existing.todayXp ?? 0 : 0,
      dailyGoalXp: existing.dailyGoalXp ?? 50,
      streak: isSameDay || isConsecutive ? existing.streak ?? 0 : 0,
      lastStudiedDate: lastStudied,
      completedPassagesCount: existing.completedPassagesCount ?? 0,
      completedActivitiesCount: existing.completedActivitiesCount ?? 0,
      completedIds: existing.completedIds || [],
      completedPassageIds: existing.completedPassageIds || [],
      averageAccuracy: existing.averageAccuracy ?? 0,
      quizAttemptCount: existing.quizAttemptCount ?? 0,
      quizScoreSum: existing.quizScoreSum ?? 0,
      grade: existing.grade || '5학년(표준)',
      avatarEmoji: existing.avatarEmoji || (role === 'teacher' ? '👩‍🏫' : '🦊'),
      interests: existing.interests || ['과학·기술', '문학·인문'],
      badges: existing.badges || ['첫 출석 환영'],
    };

    await setDoc(userDocRef, mergedRecord, { merge: true });
    return {
      profile: userRecordToStudentProfile(mergedRecord),
      role,
    };
  } else {
    const newRecord: FirestoreUserRecord = {
      uid: firebaseUser.uid,
      email: firebaseUser.email || '',
      displayName: firebaseUser.displayName || '쏙독 사용자',
      photoURL: firebaseUser.photoURL || '',
      role,
      lastLoginAt: nowIso,
      xp: 0,
      todayXp: 0,
      dailyGoalXp: 50,
      streak: 0,
      lastStudiedDate: '',
      completedPassagesCount: 0,
      completedActivitiesCount: 0,
      completedIds: [],
      completedPassageIds: [],
      averageAccuracy: 0,
      quizAttemptCount: 0,
      quizScoreSum: 0,
      grade: '5학년(표준)',
      avatarEmoji: role === 'teacher' ? '👩‍🏫' : '🐶',
      interests: ['과학·기술', '문학·인문'],
      badges: ['첫 출석 환영'],
    };

    await setDoc(userDocRef, newRecord);
    return {
      profile: userRecordToStudentProfile(newRecord),
      role,
    };
  }
}

// 인증 상태 실시간 구독 (새로고침 시에도 로그인/역할 복원)
export function subscribeToAuthState(
  callback: (payload: {
    authUser: User | null;
    profile: StudentProfile | null;
    role: UserRole | null;
  }) => void
): () => void {
  if (!firebaseAuth) {
    callback({ authUser: null, profile: null, role: null });
    return () => {};
  }

  return onAuthStateChanged(firebaseAuth, async (user) => {
    if (!user) {
      callback({ authUser: null, profile: null, role: null });
      return;
    }
    try {
      const { profile, role } = await upsertAuthenticatedUser(user);
      callback({ authUser: user, profile, role });
    } catch (error) {
      console.error('[쏙독 Auth] 사용자 동기화 실패:', error);
      const fallbackRole = resolveUserRoleByUid(user.uid);
      callback({
        authUser: user,
        profile: {
          id: user.uid,
          name: user.displayName || '쏙독 사용자',
          grade: '5학년(표준)',
          avatarEmoji: fallbackRole === 'teacher' ? '👩‍🏫' : '🐶',
          interests: ['과학·기술', '문학·인문'],
          totalXp: 0,
          todayXp: 0,
          dailyGoalXp: 50,
          streakDays: 0,
          lastActiveDate: getTodayDateString(),
          completedIds: [],
          badges: ['첫 출석 환영'],
          email: user.email || '',
          photoURL: user.photoURL || '',
          role: fallbackRole,
          isGoogleUser: true,
        },
        role: fallbackRole,
      });
    }
  });
}

// Google 팝업 로그인 실행
export async function signInWithGoogle(): Promise<{
  ok: boolean;
  profile?: StudentProfile;
  role?: UserRole;
  message: string;
}> {
  if (!firebaseAuth || !googleProvider || !firestoreDb) {
    return {
      ok: false,
      message:
        'Firebase 환경변수(.env)가 아직 설정되지 않았습니다. 상단 안내 배너를 참고해 VITE_FIREBASE_* 값을 채워 주세요.',
    };
  }

  try {
    const cred = await signInWithPopup(firebaseAuth, googleProvider);
    const { profile, role } = await upsertAuthenticatedUser(cred.user);
    await saveStudentProfile(profile);

    const roleLabel = role === 'teacher' ? '교사 계정' : '학생 계정';
    return {
      ok: true,
      profile,
      role,
      message: `${profile.name}님 환영합니다! (${roleLabel}으로 로그인됨)`,
    };
  } catch (error: unknown) {
    console.warn('[쏙독 Google 로그인] 오류:', error);
    const code = (error as { code?: string })?.code || '';
    if (code === 'auth/popup-closed-by-user') {
      return { ok: false, message: '구글 로그인 창이 닫혔어요. 다시 시도해 주세요.' };
    }
    if (code === 'auth/unauthorized-domain') {
      return {
        ok: false,
        message:
          'Firebase 콘솔 > Authentication > Settings > 승인된 도메인에 현재 도메인(localhost 또는 배포 URL)을 추가해 주세요.',
      };
    }
    return {
      ok: false,
      message:
        'Google 로그인에 실패했습니다. Firebase 콘솔에서 Google 로그인 제공업체가 활성화되어 있는지 확인해 주세요.',
    };
  }
}

export async function signOutGoogle(): Promise<void> {
  if (firebaseAuth) {
    try {
      await signOut(firebaseAuth);
    } catch (err) {
      console.warn('[쏙독 로그아웃] 오류:', err);
    }
  }
}

// 간편 로컬 체험 캐릭터 생성
export async function createQuickStudentProfile(
  name: string,
  grade: StudentProfile['grade'],
  avatarEmoji: string
): Promise<StudentProfile> {
  const newProfile: StudentProfile = {
    id: `student-${Date.now()}`,
    name: name.trim() || '쏙독 친구',
    grade,
    avatarEmoji,
    interests: ['과학·기술', '문학·인문'],
    totalXp: 0,
    todayXp: 0,
    dailyGoalXp: 50,
    streakDays: 1,
    lastActiveDate: getTodayDateString(),
    completedIds: [],
    completedPassageIds: [],
    completedPassagesCount: 0,
    averageAccuracy: 0,
    quizAttemptCount: 0,
    quizScoreSum: 0,
    badges: ['첫 출석 환영'],
    role: 'student',
  };
  await saveStudentProfile(newProfile);
  return newProfile;
}

export async function fetchStudentProfiles(): Promise<StudentProfile[]> {
  const localProfiles = readLocalJson<StudentProfile[]>(LS_PROFILES_KEY, SAMPLE_STUDENTS);
  return localProfiles.map(normalizeDailyStudentState);
}

export async function saveStudentProfile(profile: StudentProfile): Promise<void> {
  const profiles = readLocalJson<StudentProfile[]>(LS_PROFILES_KEY, SAMPLE_STUDENTS);
  const idx = profiles.findIndex((p) => p.id === profile.id);
  if (idx >= 0) {
    profiles[idx] = profile;
  } else {
    profiles.unshift(profile);
  }
  writeLocalJson(LS_PROFILES_KEY, profiles);

  if (firestoreDb && profile.isGoogleUser) {
    try {
      const record = studentProfileToUserRecord(profile);
      await setDoc(doc(firestoreDb, 'users', profile.id), record, { merge: true });
    } catch (error) {
      console.warn('[쏙독 Firestore] users 문서 업데이트 실패:', error);
    }
  }
}

// 특정 학생의 학습 로그 조회 (복합 인덱스 없이도 즉시 동작하도록 메모리 정렬 적용)
export async function fetchLearningLogs(studentUid: string): Promise<LearningLog[]> {
  const localLogs = readLocalJson<LearningLog[]>(LS_LOGS_KEY, []).filter(
    (l) => l.studentUid === studentUid || l.studentId === studentUid
  );

  if (!firestoreDb) {
    return localLogs.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 50);
  }

  try {
    const q = query(
      collection(firestoreDb, 'learningLogs'),
      where('studentUid', '==', studentUid)
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      return localLogs.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 50);
    }
    const remoteLogs = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<LearningLog, 'id'>),
    }));
    return remoteLogs.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 50);
  } catch (error) {
    console.warn('[쏙독 Firestore] 학습 로그 조회 실패, 로컬 데이터 사용:', error);
    return localLogs.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 50);
  }
}

export interface RecordActivityParams {
  activityType: ActivityType;
  step: LearningStepLabel;
  contentId: string;
  contentTitle: string;
  category?: string;
  xpEarned: number;
  score?: number; // 0~100
  correctCount?: number;
  totalQuestions: number;
  answers: QuestionAnswerDetail[];
  wrongTopics?: string[];
  isPassageCompletion?: boolean;
}

// 학생 학습 단계 완료 시 users/{uid} 요약 필드 및 learningLogs 동시 저장
export async function recordLearningActivity(
  student: StudentProfile,
  params: RecordActivityParams
): Promise<{
  updatedStudent: StudentProfile;
  savedLog: LearningLog;
  newBadge?: string;
}> {
  const nowIso = new Date().toISOString();
  const today = getTodayDateString();
  const yStr = getYesterdayDateString();

  const newLog: LearningLog = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    studentId: student.id,
    studentUid: student.id,
    studentName: student.name,
    studentEmail: student.email || '로컬 체험 계정',
    activityType: params.activityType,
    step: params.step,
    targetId: params.contentId,
    targetTitle: params.contentTitle,
    contentId: params.contentId,
    contentTitle: params.contentTitle,
    category: params.category,
    xpEarned: params.xpEarned,
    score: params.score,
    correctCount: params.correctCount,
    totalCount: params.totalQuestions,
    totalQuestions: params.totalQuestions,
    answers: params.answers,
    wrongTopics: params.wrongTopics,
    createdAt: nowIso,
  };

  // 로컬 백업 저장
  const allLogs = readLocalJson<LearningLog[]>(LS_LOGS_KEY, []);
  allLogs.unshift(newLog);
  writeLocalJson(LS_LOGS_KEY, allLogs.slice(0, 300));

  // 연속 학습일(Streak) 및 오늘 XP 계산
  const prevStudiedDate = student.lastActiveDate || '';
  const studiedTodayAlready = prevStudiedDate === today && student.todayXp > 0;
  let nextStreak = student.streakDays;

  if (params.xpEarned > 0 && !studiedTodayAlready) {
    if (prevStudiedDate === yStr) {
      nextStreak = student.streakDays + 1;
    } else if (prevStudiedDate === today) {
      nextStreak = Math.max(1, student.streakDays);
    } else {
      nextStreak = 1;
    }
  }

  const nextTodayXp =
    prevStudiedDate === today ? student.todayXp + params.xpEarned : params.xpEarned;
  const nextTotalXp = student.totalXp + params.xpEarned;

  // 완료 활동 및 지문 수 계산
  const completedIds =
    params.xpEarned > 0 && !student.completedIds.includes(params.contentId)
      ? [...student.completedIds, params.contentId]
      : student.completedIds;

  const prevPassageIds =
    student.completedPassageIds ||
    student.completedIds.filter((id) => id.startsWith('passage-') || id.startsWith('ai-'));

  const nextPassageIds =
    params.isPassageCompletion && !prevPassageIds.includes(params.contentId)
      ? [...prevPassageIds, params.contentId]
      : prevPassageIds;

  // 평균 정답률 계산 (문항이 있는 활동일 때만 누적 반영)
  let nextAttemptCount = student.quizAttemptCount ?? 0;
  let nextScoreSum = student.quizScoreSum ?? 0;
  let nextAvgAccuracy = student.averageAccuracy ?? 0;

  if (params.totalQuestions > 0 && typeof params.score === 'number') {
    nextAttemptCount += 1;
    nextScoreSum += params.score;
    nextAvgAccuracy = Math.round(nextScoreSum / nextAttemptCount);
  }

  // 배지 지급 판정
  const prevBadges = new Set(student.badges);
  const badges = new Set(student.badges);
  if (completedIds.length >= 1) badges.add('첫 쏙독 완료');
  if (nextStreak >= 3) badges.add('3일 연속 학습');
  if (nextStreak >= 7) badges.add('7일 연속 학습');
  if (nextTotalXp >= 500) badges.add('문해력 마스터 500XP');
  if (params.activityType === 'crossword' && params.xpEarned > 0) badges.add('십자말풀이 정복');
  if (params.activityType === 'debate') badges.add('꼬마 토론왕');
  if (params.activityType === 'career') badges.add('미래 꿈 탐험가');

  let earnedNewBadge: string | undefined;
  for (const b of badges) {
    if (!prevBadges.has(b)) {
      earnedNewBadge = b;
      break;
    }
  }

  const updatedStudent: StudentProfile = {
    ...student,
    totalXp: nextTotalXp,
    todayXp: nextTodayXp,
    streakDays: nextStreak,
    lastActiveDate: today,
    completedIds,
    completedPassageIds: nextPassageIds,
    completedPassagesCount: nextPassageIds.length,
    averageAccuracy: nextAvgAccuracy,
    quizAttemptCount: nextAttemptCount,
    quizScoreSum: nextScoreSum,
    badges: Array.from(badges),
  };

  // 로컬 프로필 저장
  const profiles = readLocalJson<StudentProfile[]>(LS_PROFILES_KEY, SAMPLE_STUDENTS);
  const idx = profiles.findIndex((p) => p.id === updatedStudent.id);
  if (idx >= 0) profiles[idx] = updatedStudent;
  else profiles.unshift(updatedStudent);
  writeLocalJson(LS_PROFILES_KEY, profiles);

  // Firestore 실시간 저장 (users/{uid} 요약 + learningLogs 상세 로그)
  if (firestoreDb) {
    try {
      const userRecord = studentProfileToUserRecord(updatedStudent, 'student');
      await setDoc(doc(firestoreDb, 'users', updatedStudent.id), userRecord, {
        merge: true,
      });

      const { id: _unused, ...firestoreLogPayload } = newLog;
      const logDocRef = await addDoc(
        collection(firestoreDb, 'learningLogs'),
        firestoreLogPayload
      );
      newLog.id = logDocRef.id;
    } catch (error) {
      console.warn('[쏙독 Firestore] 학습 활동 저장 오류:', error);
    }
  }

  return { updatedStudent, savedLog: newLog, newBadge: earnedNewBadge };
}

// ========================================================
// 교사 대시보드 전용 조회/실시간 구독 API
// ========================================================

export function subscribeAllStudentsForTeacher(
  onData: (students: FirestoreUserRecord[]) => void,
  onError?: (err: unknown) => void
): () => void {
  if (!firestoreDb) {
    const localList = readLocalJson<StudentProfile[]>(LS_PROFILES_KEY, SAMPLE_STUDENTS).map((p) =>
      studentProfileToUserRecord(p, 'student')
    );
    onData(localList);
    return () => {};
  }

  const q = query(collection(firestoreDb, 'users'), where('role', '==', 'student'));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as FirestoreUserRecord)
        .sort((a, b) => (b.xp ?? 0) - (a.xp ?? 0));
      onData(list);
    },
    (err) => {
      console.warn('[쏙독 교사 대시보드] 학생 목록 구독 오류:', err);
      if (onError) onError(err);
    }
  );
}

export function subscribeStudentLogsForTeacher(
  studentUid: string,
  onData: (logs: LearningLog[]) => void
): () => void {
  if (!firestoreDb) {
    const localLogs = readLocalJson<LearningLog[]>(LS_LOGS_KEY, [])
      .filter((l) => l.studentUid === studentUid || l.studentId === studentUid)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    onData(localLogs);
    return () => {};
  }

  const q = query(
    collection(firestoreDb, 'learningLogs'),
    where('studentUid', '==', studentUid)
  );
  return onSnapshot(
    q,
    (snap) => {
      const logs = snap.docs
        .map((d) => ({
          id: d.id,
          ...(d.data() as Omit<LearningLog, 'id'>),
        }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(logs);
    },
    (err) => {
      console.warn('[쏙독 교사 대시보드] 학생 로그 구독 오류:', err);
      onData([]);
    }
  );
}

// ========================================================
// 토론 투표 및 댓글 API
// ========================================================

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

  if (!firestoreDb) {
    return { votes: localVotes, comments: localComments, userVotes };
  }

  try {
    const votesResult = { ...localVotes };
    for (const topic of SAMPLE_DEBATES) {
      const voteDoc = await getDoc(doc(firestoreDb, 'debateVotes', topic.id));
      if (voteDoc.exists()) {
        const data = voteDoc.data() as { pro?: number; con?: number };
        votesResult[topic.id] = {
          pro: data.pro ?? topic.initialProCount,
          con: data.con ?? topic.initialConCount,
        };
      } else {
        await setDoc(doc(firestoreDb, 'debateVotes', topic.id), {
          pro: topic.initialProCount,
          con: topic.initialConCount,
        });
      }
    }

    const cmtSnap = await getDocs(
      query(collection(firestoreDb, 'debateComments'), orderBy('createdAt', 'desc'), limit(50))
    );
    const comments = cmtSnap.empty
      ? localComments
      : cmtSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<DebateComment, 'id'>),
        }));

    return { votes: votesResult, comments, userVotes };
  } catch (error) {
    console.warn('[쏙독 Firestore] 토론 데이터 조회 실패, 로컬 데이터 사용:', error);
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

    if (firestoreDb) {
      try {
        await setDoc(
          doc(firestoreDb, 'debateVotes', topicId),
          {
            pro: stance === '찬성' ? increment(1) : increment(prev === '찬성' ? -1 : 0),
            con: stance === '반대' ? increment(1) : increment(prev === '반대' ? -1 : 0),
          },
          { merge: true }
        );
      } catch (error) {
        console.warn('[쏙독 Firestore] 토론 투표 저장 실패:', error);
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

  if (firestoreDb) {
    try {
      const { id: _unused, ...payload } = newComment;
      const docRef = await addDoc(collection(firestoreDb, 'debateComments'), payload);
      newComment.id = docRef.id;
    } catch (error) {
      console.warn('[쏙독 Firestore] 토론 의견 저장 실패:', error);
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
