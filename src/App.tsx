import { useEffect, useState } from 'react';
import { AlertTriangle, CheckSquare, X } from 'lucide-react';
import {
  getLevelInfo,
  getTodayDateString,
  SAMPLE_CAREERS,
  SAMPLE_CROSSWORDS,
  SAMPLE_DEBATES,
  SAMPLE_PASSAGES,
  SAMPLE_STUDENTS,
  SAMPLE_TRIVIA,
} from './data/sampleData';
import type {
  AIRecommendation,
  CareerProfile,
  CrosswordPuzzle,
  DailyRoutineProgress,
  DebateComment,
  DifficultyLevel,
  LearningLog,
  MainTab,
  QuestionAnswerDetail,
  ReadingPassage,
  RewardCelebration,
  StudentProfile,
  TopicCategory,
  TriviaCard,
  UserRole,
} from './types/ssokdok';
import {
  fetchDebateData,
  fetchLearningLogs,
  fetchStudentProfiles,
  getStorageMode,
  isFirebaseConfigured,
  missingFirebaseEnvKeys,
  recordLearningActivity,
  resolveUserRoleByUid,
  saveStudentProfile,
  signInWithGoogle,
  signOutGoogle,
  subscribeToAuthState,
  submitDebateComment,
  submitDebateVote,
} from './services/firebaseService';
import type { DebateVoteCounts } from './services/firebaseService';
import {
  buildFallbackRecommendation,
  fetchAIRecommendation,
  getBalancedPassageRecommendations,
} from './services/openaiService';
import { HeaderNav } from './components/HeaderNav';
import { DashboardView } from './components/DashboardView';
import { ReadingView } from './components/ReadingView';
import { TriviaView } from './components/TriviaView';
import { DebateView } from './components/DebateView';
import { CareerView } from './components/CareerView';
import { CrosswordView } from './components/CrosswordView';
import { TeacherDashboardView } from './components/TeacherDashboardView';
import { MyPageView } from './components/MyPageView';
import { SettingsModal } from './components/SettingsModal';
import { WelcomeLauncher } from './components/WelcomeLauncher';
import { RewardModal } from './components/RewardModal';
import { LockGuardModal } from './components/LockGuardModal';
import { SessionSummaryModal } from './components/SessionSummaryModal';

const EXTENSION_TAB_NAMES: Partial<Record<MainTab, string>> = {
  crossword: '십자말풀이 미니게임',
  debate: '생각 키우는 토론 거리',
  career: '진로 및 직업 탐구',
  trivia: '교과 연계 상식',
};

const LS_ROUTINE_PREFIX = 'ssokdok_routine_v1_';

function loadSavedRoutine(studentId: string, defaultPassageId: string): DailyRoutineProgress {
  const key = `${LS_ROUTINE_PREFIX}${studentId}_${getTodayDateString()}`;
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as DailyRoutineProgress;
  } catch {
    // ignore
  }
  return {
    passageId: defaultPassageId,
    step1ReadDone: false,
    step2VocabDone: false,
    step3QuizDone: false,
  };
}

function saveRoutineState(studentId: string, progress: DailyRoutineProgress): void {
  const key = `${LS_ROUTINE_PREFIX}${studentId}_${getTodayDateString()}`;
  try {
    localStorage.setItem(key, JSON.stringify(progress));
  } catch {
    // ignore
  }
}

function deriveRoutineFromTodayLogs(
  base: DailyRoutineProgress,
  logs: LearningLog[]
): DailyRoutineProgress {
  const today = getTodayDateString();
  const todayLogs = logs.filter((l) => l.createdAt.startsWith(today));
  const hasRead = todayLogs.some((l) => l.step === '지문읽기');
  const hasVocab = todayLogs.some((l) => l.step === '어휘확인');
  const hasQuiz = todayLogs.some((l) => l.step === '어휘퀴즈');

  return {
    passageId: base.passageId,
    step1ReadDone: base.step1ReadDone || hasRead,
    step2VocabDone: base.step2VocabDone || hasVocab,
    step3QuizDone: base.step3QuizDone || hasQuiz,
  };
}

export function App() {
  const [showWelcome, setShowWelcome] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [hideEnvBanner, setHideEnvBanner] = useState<boolean>(false);

  // Google 인증 및 교사/학생 역할
  const [isGoogleLoggedIn, setIsGoogleLoggedIn] = useState<boolean>(false);
  const [userRole, setUserRole] = useState<UserRole | null>(null);

  // 학생 및 지문 상태
  const [students, setStudents] = useState<StudentProfile[]>(SAMPLE_STUDENTS);
  const [activeStudentId, setActiveStudentId] = useState<string>(SAMPLE_STUDENTS[0].id);
  const [logs, setLogs] = useState<LearningLog[]>([]);
  const [passages, setPassages] = useState<ReadingPassage[]>(SAMPLE_PASSAGES);
  const [selectedPassageId, setSelectedPassageId] = useState<string>(
    SAMPLE_PASSAGES[0]?.id || ''
  );

  // 순차 1~3단계 잠금/해제 상태
  const [routineProgress, setRoutineProgress] = useState<DailyRoutineProgress>(() =>
    loadSavedRoutine(SAMPLE_STUDENTS[0].id, SAMPLE_PASSAGES[0]?.id || '')
  );
  const [requestedStep, setRequestedStep] = useState<'read' | 'vocab' | 'quiz'>('read');
  const [readingJumpKey, setReadingJumpKey] = useState<number>(0);
  const [lockModalInfo, setLockModalInfo] = useState<{ open: boolean; name: string }>({
    open: false,
    name: '',
  });
  const [summaryModalOpen, setSummaryModalOpen] = useState<boolean>(false);

  // 토론 상태
  const [debateVotes, setDebateVotes] = useState<DebateVoteCounts>({});
  const [userVotes, setUserVotes] = useState<Record<string, '찬성' | '반대'>>({});
  const [debateComments, setDebateComments] = useState<DebateComment[]>([]);

  // AI 추천 상태
  const [recommendation, setRecommendation] = useState<AIRecommendation | null>(() =>
    buildFallbackRecommendation(SAMPLE_STUDENTS[0], [])
  );
  const [loadingRec, setLoadingRec] = useState(false);

  // 설정/축하/토스트 모달
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [celebration, setCelebration] = useState<RewardCelebration | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const storageMode = getStorageMode();
  const currentStudent =
    students.find((s) => s.id === activeStudentId) || students[0];
  const currentPassage =
    passages.find((p) => p.id === selectedPassageId) || passages[0];

  // 1~3단계 모두 완료 시 모든 자투리 확장 활동 잠금 해제 (교사 계정은 상시 열람 가능)
  const isExtensionUnlocked =
    userRole === 'teacher' ||
    (routineProgress.step1ReadDone &&
      routineProgress.step2VocabDone &&
      routineProgress.step3QuizDone);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const syncStudentRoutine = (studentId: string, studentLogs: LearningLog[]) => {
    const base = loadSavedRoutine(studentId, SAMPLE_PASSAGES[0]?.id || '');
    const merged = deriveRoutineFromTodayLogs(base, studentLogs);
    setRoutineProgress(merged);
    saveRoutineState(studentId, merged);
  };

  useEffect(() => {
    let cancelled = false;

    async function initData() {
      const [loadedProfiles, debateData] = await Promise.all([
        fetchStudentProfiles(),
        fetchDebateData(),
      ]);
      if (cancelled) return;

      setStudents(loadedProfiles);
      setDebateVotes(debateData.votes);
      setDebateComments(debateData.comments);
      setUserVotes(debateData.userVotes);

      const firstId = loadedProfiles[0]?.id || SAMPLE_STUDENTS[0].id;
      const firstLogs = await fetchLearningLogs(firstId);
      if (cancelled) return;
      setLogs(firstLogs);
      syncStudentRoutine(firstId, firstLogs);
      if (loadedProfiles[0]) {
        setRecommendation(buildFallbackRecommendation(loadedProfiles[0], firstLogs));
      }
    }

    void initData();

    const unsubAuth = subscribeToAuthState(async ({ authUser, profile, role }) => {
      if (cancelled) return;
      if (authUser && profile && role) {
        setIsGoogleLoggedIn(true);
        setUserRole(role);
        setStudents((prev) => {
          const exists = prev.some((p) => p.id === profile.id);
          return exists
            ? prev.map((p) => (p.id === profile.id ? profile : p))
            : [profile, ...prev];
        });
        setActiveStudentId(profile.id);
        const userLogs = await fetchLearningLogs(profile.id);
        if (!cancelled) {
          setLogs(userLogs);
          syncStudentRoutine(profile.id, userLogs);
          setRecommendation(buildFallbackRecommendation(profile, userLogs));
        }
      } else {
        setIsGoogleLoggedIn(false);
        setUserRole(null);
        setActiveTab((prev) => (prev === 'teacher' ? 'home' : prev));
      }
    });

    return () => {
      cancelled = true;
      unsubAuth();
    };
  }, []);

  // 내비게이션 탭 이동 시 순차 잠금(Lock) 및 교사 권한 검사
  const handleSafeChangeTab = (tab: MainTab) => {
    if (tab === 'teacher') {
      handleRequestTeacherMode();
      return;
    }

    const extensionName = EXTENSION_TAB_NAMES[tab];
    if (extensionName && !isExtensionUnlocked) {
      setLockModalInfo({ open: true, name: extensionName });
      return;
    }

    setActiveTab(tab);
  };

  const handleJumpToRoutineStep = (step: 'read' | 'vocab' | 'quiz') => {
    setShowWelcome(false);
    setRequestedStep(step);
    setReadingJumpKey((k) => k + 1);
    setActiveTab('reading');
  };

  const handleRequestTeacherMode = () => {
    if (!isFirebaseConfigured) {
      const msg =
        'Firebase 환경변수(.env)가 아직 설정되지 않았습니다. VITE_FIREBASE_* 설정을 확인해 주세요.';
      showToast(msg);
      return;
    }

    if (!isGoogleLoggedIn) {
      const msg = '교사 모드는 먼저 Google 로그인을 해야 접근할 수 있습니다.';
      showToast(msg);
      return;
    }

    const verifiedRole = resolveUserRoleByUid(currentStudent.id);
    if (verifiedRole !== 'teacher') {
      const msg = `접근 불가: 현재 UID(${currentStudent.id})가 교사 UID 목록에 등록되어 있지 않습니다.`;
      showToast(msg);
      return;
    }

    setShowWelcome(false);
    setActiveTab('teacher');
    showToast('👩‍🏫 교사 대시보드로 이동했습니다.');
  };

  const handleGoogleLogin = async () => {
    const res = await signInWithGoogle();
    if (res.ok && res.profile && res.role) {
      setIsGoogleLoggedIn(true);
      setUserRole(res.role);
      const profile = res.profile;
      setStudents((prev) => {
        const exists = prev.some((p) => p.id === profile.id);
        return exists
          ? prev.map((p) => (p.id === profile.id ? profile : p))
          : [profile, ...prev];
      });
      setActiveStudentId(profile.id);
      const userLogs = await fetchLearningLogs(profile.id);
      setLogs(userLogs);
      syncStudentRoutine(profile.id, userLogs);
    }
    showToast(res.message);
  };

  const handleGoogleLogout = async () => {
    await signOutGoogle();
    setIsGoogleLoggedIn(false);
    setUserRole(null);
    setShowWelcome(true);
    setActiveTab('home');

    const fallbackProfiles = await fetchStudentProfiles();
    const sampleOnly = fallbackProfiles.filter((p) => !p.isGoogleUser);
    const nextList = sampleOnly.length > 0 ? sampleOnly : SAMPLE_STUDENTS;
    setStudents(nextList);
    setActiveStudentId(nextList[0].id);
    const sampleLogs = await fetchLearningLogs(nextList[0].id);
    setLogs(sampleLogs);
    syncStudentRoutine(nextList[0].id, sampleLogs);
    showToast('로그아웃되었습니다.');
  };

  const handleUpdateStudentName = async (name: string) => {
    const updated = { ...currentStudent, name };
    setStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    await saveStudentProfile(updated);
    showToast(`이름이 "${name}"(으)로 저장되었어요!`);
  };

  const handleChangeAvatar = async (emoji: string) => {
    const updated = { ...currentStudent, avatarEmoji: emoji };
    setStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    await saveStudentProfile(updated);
    showToast(`${emoji} 아바타가 변경되었어요!`);
  };

  const handleStartRecommendedPassage = (passageId: string) => {
    setSelectedPassageId(passageId);
    setShowWelcome(false);
    setRequestedStep('read');
    setReadingJumpKey((k) => k + 1);
    setActiveTab('reading');
  };

  const handleRefreshRecommendation = async () => {
    setLoadingRec(true);
    const rec = await fetchAIRecommendation(currentStudent, logs);
    setRecommendation(rec);
    setLoadingRec(false);
  };

  const handleChangeDifficulty = async (level: DifficultyLevel) => {
    const updated = { ...currentStudent, grade: level };
    setStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    await saveStudentProfile(updated);
    showToast(`난이도가 "${level}"(으)로 변경되었어요.`);
  };

  const handleToggleInterest = async (category: TopicCategory) => {
    const exists = currentStudent.interests.includes(category);
    const nextInterests = exists
      ? currentStudent.interests.filter((c) => c !== category)
      : [...currentStudent.interests, category];
    if (nextInterests.length === 0) return;

    const updated = { ...currentStudent, interests: nextInterests };
    setStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    await saveStudentProfile(updated);
  };

  const applyActivityWithCelebration = (
    prevStudent: StudentProfile,
    updatedStudent: StudentProfile,
    savedLog: LearningLog,
    title: string,
    subtitle: string,
    newBadge?: string,
    silent?: boolean
  ) => {
    const prevLv = getLevelInfo(prevStudent.totalXp).level;
    const nextLvInfo = getLevelInfo(updatedStudent.totalXp);

    setStudents((prev) =>
      prev.map((s) => (s.id === updatedStudent.id ? updatedStudent : s))
    );
    setLogs((prev) => [savedLog, ...prev]);
    setRecommendation(buildFallbackRecommendation(updatedStudent, [savedLog, ...logs]));

    if (!silent) {
      setCelebration({
        title,
        subtitle,
        xpEarned: savedLog.xpEarned,
        leveledUpTo:
          nextLvInfo.level > prevLv
            ? {
                level: nextLvInfo.level,
                title: nextLvInfo.title,
                emoji: nextLvInfo.emoji,
              }
            : undefined,
        newBadge,
      });
    }
  };

  // 필수 1단계: 짧은 글 읽기 완료
  const handleCompleteStep1Read = async (passage: ReadingPassage) => {
    const nextRoutine: DailyRoutineProgress = {
      ...routineProgress,
      passageId: passage.id,
      step1ReadDone: true,
    };
    setRoutineProgress(nextRoutine);
    saveRoutineState(currentStudent.id, nextRoutine);

    const prev = currentStudent;
    const { updatedStudent, savedLog } = await recordLearningActivity(prev, {
      activityType: 'reading',
      step: '지문읽기',
      contentId: `${passage.id}-read`,
      contentTitle: `${passage.title} (1단계 글 읽기)`,
      category: passage.category,
      xpEarned: 5,
      totalQuestions: 0,
      answers: [],
    });
    applyActivityWithCelebration(prev, updatedStudent, savedLog, '', '', undefined, true);
    showToast('📖 1단계 짧은 글 읽기 완료! (+5 XP)');
  };

  // 필수 2단계: 어휘·맥락/한자어 확인 완료
  const handleCompleteStep2Vocab = async (
    passage: ReadingPassage,
    checkedWords: string[]
  ) => {
    const nextRoutine: DailyRoutineProgress = {
      ...routineProgress,
      passageId: passage.id,
      step1ReadDone: true,
      step2VocabDone: true,
    };
    setRoutineProgress(nextRoutine);
    saveRoutineState(currentStudent.id, nextRoutine);

    const vocabDetails: QuestionAnswerDetail[] = passage.vocabList.map((v, idx) => ({
      questionId: `vocab-${idx}`,
      question: `어휘·한자어 확인: ${v.word}`,
      selectedAnswer: checkedWords.includes(v.word) ? '뜻풀이 확인 완료' : '목록 확인',
      correctAnswer: '뜻풀이 확인 완료',
      isCorrect: true,
    }));

    const prev = currentStudent;
    const { updatedStudent, savedLog } = await recordLearningActivity(prev, {
      activityType: 'vocab',
      step: '어휘확인',
      contentId: `${passage.id}-vocab`,
      contentTitle: `${passage.title} (2단계 어휘·한자어)`,
      category: passage.category,
      xpEarned: 5,
      totalQuestions: 0,
      answers: vocabDetails,
    });
    applyActivityWithCelebration(prev, updatedStudent, savedLog, '', '', undefined, true);
    showToast('🔍 2단계 어휘·한자어 확인 완료! (+5 XP)');
  };

  // 필수 3단계: 맥락 이해 퀴즈 완료 -> 모든 자투리 확장 활동 잠금 해제! (복습 시 10 XP)
  const handleCompleteStep3Quiz = async ({
    passage,
    correctCount,
    totalCount,
    answers,
    wrongTopics,
    isReview,
  }: {
    passage: ReadingPassage;
    correctCount: number;
    totalCount: number;
    answers: QuestionAnswerDetail[];
    wrongTopics: string[];
    isReview: boolean;
  }) => {
    const nextRoutine: DailyRoutineProgress = {
      passageId: passage.id,
      step1ReadDone: true,
      step2VocabDone: true,
      step3QuizDone: true,
    };
    setRoutineProgress(nextRoutine);
    saveRoutineState(currentStudent.id, nextRoutine);

    const earnedXp = isReview ? 10 : passage.xpReward;
    const score = Math.round((correctCount / Math.max(1, totalCount)) * 100);
    const prev = currentStudent;
    const { updatedStudent, savedLog, newBadge } = await recordLearningActivity(prev, {
      activityType: 'quiz',
      step: '어휘퀴즈',
      contentId: passage.id,
      contentTitle: isReview ? `${passage.title} (복습)` : passage.title,
      category: passage.category,
      xpEarned: earnedXp,
      score,
      correctCount,
      totalQuestions: totalCount,
      answers,
      wrongTopics,
      isPassageCompletion: !isReview,
    });
    applyActivityWithCelebration(
      prev,
      updatedStudent,
      savedLog,
      isReview ? '🔄 지문 복습 완료! (+10 XP)' : '🔓 기본 루틴 1~3단계 완주!',
      `"${passage.title}" 정답률 ${score}%! 이제 십자말풀이·토론·진로 코너가 모두 열렸어요!`,
      newBadge
    );
  };

  // 확장 활동 핸들러들
  const handleCompleteTrivia = async (
    card: TriviaCard,
    selectedAnswer: string,
    isCorrect: boolean
  ) => {
    const prev = currentStudent;
    const score = isCorrect ? 100 : 0;
    const { updatedStudent, savedLog, newBadge } = await recordLearningActivity(prev, {
      activityType: 'trivia',
      step: '교과상식',
      contentId: card.id,
      contentTitle: card.title,
      category: card.subject,
      xpEarned: card.xpReward,
      score,
      correctCount: isCorrect ? 1 : 0,
      totalQuestions: 1,
      answers: [
        {
          questionId: card.id,
          question: card.checkQuestion,
          selectedAnswer,
          correctAnswer: card.checkAnswer,
          isCorrect,
        },
      ],
    });
    applyActivityWithCelebration(
      prev,
      updatedStudent,
      savedLog,
      '교과 상식 쏙!',
      `"${card.title}" 상식 확인 완료!`,
      newBadge
    );
  };

  const handleDebateVote = async (topicId: string, stance: '찬성' | '반대') => {
    const res = await submitDebateVote(topicId, stance);
    setDebateVotes(res.votes);
    setUserVotes(res.userVotes);
    showToast(`👍 "${stance}" 입장에 투표했습니다!`);
  };

  const handleDebateComment = async (
    topicId: string,
    stance: '찬성' | '반대',
    content: string,
    aiFeedback?: string
  ) => {
    const topicObj = SAMPLE_DEBATES.find((t) => t.id === topicId);
    const newComment = await submitDebateComment({
      topicId,
      authorName: `${currentStudent.name}(${currentStudent.grade.split('(')[0]})`,
      stance,
      content,
      aiFeedback,
    });
    setDebateComments((prev) => [newComment, ...prev]);

    const prev = currentStudent;
    const { updatedStudent, savedLog, newBadge } = await recordLearningActivity(prev, {
      activityType: 'debate',
      step: '토론',
      contentId: `${topicId}-${Date.now()}`,
      contentTitle: topicObj?.title || '토론 의견 작성',
      category: '사회·시사',
      xpEarned: 15,
      totalQuestions: 0,
      answers: [
        {
          questionId: topicId,
          question: topicObj?.title || '찬반 토론 의견',
          selectedAnswer: `[${stance}] ${content}`,
          correctAnswer: '근거 있는 의견 표현',
          isCorrect: true,
        },
      ],
    });
    applyActivityWithCelebration(
      prev,
      updatedStudent,
      savedLog,
      '멋진 토론 의견 등록!',
      'AI 토론 코치의 관점 피드백도 함께 확인해 보세요!',
      newBadge
    );
  };

  const handleCompleteCareerRead = async (career: CareerProfile) => {
    const prev = currentStudent;
    const { updatedStudent, savedLog, newBadge } = await recordLearningActivity(prev, {
      activityType: 'career',
      step: '진로탐구',
      contentId: career.id,
      contentTitle: `${career.title} 인터뷰 읽기`,
      category: career.recommendedTopic,
      xpEarned: 5,
      totalQuestions: 0,
      answers: [],
    });
    applyActivityWithCelebration(
      prev,
      updatedStudent,
      savedLog,
      '진로 인터뷰 읽기 완료! (+5 XP)',
      `${career.title} 멘토에게 직접 질문하면 +5 XP를 더 받을 수 있어요!`,
      newBadge
    );
  };

  const handleAskCareerQuestion = async (
    career: CareerProfile,
    question: string,
    answer: string
  ) => {
    const prev = currentStudent;
    const { updatedStudent, savedLog, newBadge } = await recordLearningActivity(prev, {
      activityType: 'career',
      step: '진로탐구',
      contentId: `${career.id}-qa`,
      contentTitle: `${career.title} 추가 인터뷰 질문`,
      category: career.recommendedTopic,
      xpEarned: 5,
      totalQuestions: 1,
      correctCount: 1,
      score: 100,
      answers: [
        {
          questionId: `${career.id}-qa`,
          question,
          selectedAnswer: question,
          correctAnswer: answer,
          isCorrect: true,
        },
      ],
    });
    applyActivityWithCelebration(
      prev,
      updatedStudent,
      savedLog,
      '꼬마 기자 질문 완료! (+5 XP)',
      `${career.title} 멘토에게 멋진 질문을 건네 보았어요!`,
      newBadge
    );
  };

  const handleCompleteCrossword = async (
    puzzle: CrosswordPuzzle,
    answers: QuestionAnswerDetail[]
  ) => {
    const prev = currentStudent;
    const correctCount = answers.filter((a) => a.isCorrect).length;
    const score =
      answers.length > 0 ? Math.round((correctCount / answers.length) * 100) : 100;

    const { updatedStudent, savedLog, newBadge } = await recordLearningActivity(prev, {
      activityType: 'crossword',
      step: '십자말풀이',
      contentId: puzzle.id,
      contentTitle: puzzle.title,
      category: '십자말풀이',
      xpEarned: puzzle.xpReward,
      score,
      correctCount,
      totalQuestions: answers.length,
      answers,
    });
    applyActivityWithCelebration(
      prev,
      updatedStudent,
      savedLog,
      '십자말풀이 미니게임 정복!',
      '『북돋움』 핵심 어휘를 완벽하게 복습했어요!',
      newBadge
    );
  };

  if (showWelcome && currentPassage) {
    return (
      <>
        {toastMessage && (
          <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl bg-slate-900 text-white text-xs sm:text-sm font-bold shadow-lg">
            {toastMessage}
          </div>
        )}
        <WelcomeLauncher
          student={currentStudent}
          currentPassage={currentPassage}
          routineProgress={routineProgress}
          isFirebaseReady={isFirebaseConfigured}
          missingEnvKeys={missingFirebaseEnvKeys}
          isGoogleLoggedIn={isGoogleLoggedIn}
          userRole={userRole}
          onGoogleLogin={handleGoogleLogin}
          onGoogleLogout={handleGoogleLogout}
          onEnterStudent={() => {
            setShowWelcome(false);
            setActiveTab('home');
          }}
          onEnterTeacher={handleRequestTeacherMode}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col pb-24 lg:pb-12">
      {!isFirebaseConfigured && !hideEnvBanner && (
        <div className="bg-amber-100 border-b border-amber-300 px-4 py-2 text-xs text-amber-950">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-bold">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                Firebase 환경변수가 비어 있어 로컬 모드로 실행 중입니다. (
                <code>.env</code> 설정 시 Google 로그인 및 Firestore 활성화)
              </span>
            </div>
            <button
              onClick={() => setHideEnvBanner(true)}
              className="p-1 hover:bg-amber-200 rounded-lg cursor-pointer"
              aria-label="배너 닫기"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <HeaderNav
        activeTab={activeTab}
        onChangeTab={handleSafeChangeTab}
        student={currentStudent}
        isUnlocked={isExtensionUnlocked}
        isGoogleLoggedIn={isGoogleLoggedIn}
        userRole={userRole}
        onGoogleLogin={handleGoogleLogin}
        onGoogleLogout={handleGoogleLogout}
        onOpenFinishSummary={() => setSummaryModalOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        storageMode={storageMode}
      />

      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-40 px-5 py-3 rounded-2xl bg-slate-900 text-white text-xs sm:text-sm font-bold shadow-lg">
          {toastMessage}
        </div>
      )}

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 pt-6">
        {activeTab === 'home' && currentPassage && (
          <DashboardView
            student={currentStudent}
            logs={logs}
            passages={passages}
            currentPassage={currentPassage}
            routineProgress={routineProgress}
            isUnlocked={isExtensionUnlocked}
            recommendation={recommendation}
            loadingRec={loadingRec}
            onRefreshRecommendation={handleRefreshRecommendation}
            onNavigate={handleSafeChangeTab}
            onStartRecommendedPassage={handleStartRecommendedPassage}
            onJumpToRoutineStep={handleJumpToRoutineStep}
            onOpenFinishSummary={() => setSummaryModalOpen(true)}
          />
        )}

        {activeTab === 'mypage' && (
          <MyPageView
            student={currentStudent}
            logs={logs}
            readCategories={
              getBalancedPassageRecommendations(currentStudent, logs, passages).readCategories
            }
            onChangeAvatar={handleChangeAvatar}
            onChangeName={handleUpdateStudentName}
            onChangeDifficulty={handleChangeDifficulty}
            onToggleInterest={handleToggleInterest}
            onOpenFinishSummary={() => setSummaryModalOpen(true)}
          />
        )}

        {activeTab === 'reading' && (
          <ReadingView
            key={readingJumpKey}
            passages={passages}
            logs={logs}
            selectedPassageId={selectedPassageId}
            onSelectPassageId={setSelectedPassageId}
            routineProgress={routineProgress}
            initialStep={requestedStep}
            student={currentStudent}
            onAddPassage={(p) => setPassages((prev) => [p, ...prev])}
            onCompleteStep1Read={handleCompleteStep1Read}
            onCompleteStep2Vocab={handleCompleteStep2Vocab}
            onCompleteStep3Quiz={handleCompleteStep3Quiz}
            onGoExtensionCorner={(tab) => handleSafeChangeTab(tab)}
          />
        )}

        {activeTab === 'trivia' && (
          <TriviaView
            triviaList={SAMPLE_TRIVIA}
            student={currentStudent}
            onCompleteTrivia={handleCompleteTrivia}
            onGoNextCorner={() => handleSafeChangeTab('crossword')}
          />
        )}

        {activeTab === 'debate' && (
          <DebateView
            topics={SAMPLE_DEBATES}
            votes={debateVotes}
            userVotes={userVotes}
            comments={debateComments}
            student={currentStudent}
            onVote={handleDebateVote}
            onAddComment={handleDebateComment}
          />
        )}

        {activeTab === 'career' && (
          <CareerView
            careers={SAMPLE_CAREERS}
            student={currentStudent}
            onCompleteCareerRead={handleCompleteCareerRead}
            onAskCareerQuestion={handleAskCareerQuestion}
            onGoToReading={() => setActiveTab('reading')}
          />
        )}

        {activeTab === 'crossword' && (
          <CrosswordView
            puzzles={SAMPLE_CROSSWORDS}
            student={currentStudent}
            onCompleteCrossword={handleCompleteCrossword}
          />
        )}

        {activeTab === 'teacher' && (
          <TeacherDashboardView
            currentUserRole={userRole}
            currentUserEmail={currentStudent.email}
          />
        )}

        {/* 모든 학습 코너 하단에서도 누를 수 있는 '학습 종료' 바 */}
        {activeTab !== 'home' && activeTab !== 'teacher' && (
          <div className="max-w-3xl mx-auto mt-6 flex justify-end">
            <button
              onClick={() => setSummaryModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-extrabold cursor-pointer"
            >
              <CheckSquare className="w-4 h-4 text-emerald-400" />
              <span>학습 종료 및 오늘 결과 요약 보기</span>
            </button>
          </div>
        )}
      </main>

      {/* 잠긴 메뉴 클릭 시 안내 및 미완료 단계 이동 모달 */}
      <LockGuardModal
        isOpen={lockModalInfo.open}
        lockedFeatureName={lockModalInfo.name}
        routineProgress={routineProgress}
        onGoToMissingStep={(step) => handleJumpToRoutineStep(step)}
        onClose={() => setLockModalInfo({ open: false, name: '' })}
      />

      {/* '학습 종료' 마무리 요약 화면 모달 */}
      <SessionSummaryModal
        isOpen={summaryModalOpen}
        student={currentStudent}
        routineProgress={routineProgress}
        logs={logs}
        isGoogleLoggedIn={isGoogleLoggedIn}
        storageMode={storageMode}
        onGoHome={() => {
          setSummaryModalOpen(false);
          setActiveTab('home');
        }}
        onContinueActivity={() => {
          setSummaryModalOpen(false);
        }}
        onClose={() => setSummaryModalOpen(false)}
      />

      <RewardModal celebration={celebration} onClose={() => setCelebration(null)} />

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        storageMode={storageMode}
        userRole={userRole}
        userEmail={currentStudent.email}
        onRequestTeacherMode={handleRequestTeacherMode}
        onResetDemo={async () => {
          const loaded = await fetchStudentProfiles();
          setStudents(loaded);
          setActiveStudentId(loaded[0].id);
          setLogs([]);
          syncStudentRoutine(loaded[0].id, []);
          showToast('로컬 학습 기록이 초기화되었어요.');
        }}
      />
    </div>
  );
}

export default App;
