import { useEffect, useState } from 'react';
import {
  getLevelInfo,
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
  DebateComment,
  DifficultyLevel,
  LearningLog,
  MainTab,
  ReadingPassage,
  RewardCelebration,
  StudentProfile,
  TopicCategory,
  TriviaCard,
} from './types/ssokdok';
import {
  createQuickStudentProfile,
  fetchDebateData,
  fetchLearningLogs,
  fetchStudentProfiles,
  getStorageMode,
  recordLearningActivity,
  saveStudentProfile,
  signInWithGoogleOptional,
  submitDebateComment,
  submitDebateVote,
} from './services/firebaseService';
import type { DebateVoteCounts } from './services/firebaseService';
import {
  buildFallbackRecommendation,
  fetchAIRecommendation,
} from './services/openaiService';
import { HeaderNav } from './components/HeaderNav';
import { DashboardView } from './components/DashboardView';
import { ReadingView } from './components/ReadingView';
import { TriviaView } from './components/TriviaView';
import { DebateView } from './components/DebateView';
import { CareerView } from './components/CareerView';
import { CrosswordView } from './components/CrosswordView';
import { SettingsModal } from './components/SettingsModal';
import { WelcomeLauncher } from './components/WelcomeLauncher';
import { RewardModal } from './components/RewardModal';

export function App() {
  // 첫 진입 시 듀오링고 스타일의 '오늘의 출석 런처(Streak + XP + 시작하기)' 표시
  const [showWelcome, setShowWelcome] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<MainTab>('home');

  const [students, setStudents] = useState<StudentProfile[]>(SAMPLE_STUDENTS);
  const [activeStudentId, setActiveStudentId] = useState<string>(SAMPLE_STUDENTS[0].id);
  const [logs, setLogs] = useState<LearningLog[]>([]);
  const [passages, setPassages] = useState<ReadingPassage[]>(SAMPLE_PASSAGES);

  // 토론 상태
  const [debateVotes, setDebateVotes] = useState<DebateVoteCounts>({});
  const [userVotes, setUserVotes] = useState<Record<string, '찬성' | '반대'>>({});
  const [debateComments, setDebateComments] = useState<DebateComment[]>([]);

  // AI 추천 상태
  const [recommendation, setRecommendation] = useState<AIRecommendation | null>(() =>
    buildFallbackRecommendation(SAMPLE_STUDENTS[0], [])
  );
  const [loadingRec, setLoadingRec] = useState(false);

  // 설정 모달, 보상 축하 모달, 토스트 알림
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [celebration, setCelebration] = useState<RewardCelebration | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const storageMode = getStorageMode();
  const currentStudent =
    students.find((s) => s.id === activeStudentId) || students[0];

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  };

  // 초기 외부 저장소(Firestore 또는 localStorage) 동기화
  useEffect(() => {
    let cancelled = false;
    async function syncFromStorage() {
      const loadedProfiles = await fetchStudentProfiles();
      if (cancelled) return;
      const targetId = loadedProfiles[0]?.id || SAMPLE_STUDENTS[0].id;
      const [studentLogs, debateData] = await Promise.all([
        fetchLearningLogs(targetId),
        fetchDebateData(),
      ]);
      if (cancelled) return;

      setStudents(loadedProfiles);
      setActiveStudentId(targetId);
      setLogs(studentLogs);
      setDebateVotes(debateData.votes);
      setDebateComments(debateData.comments);
      setUserVotes(debateData.userVotes);

      const firstStudent = loadedProfiles[0] || SAMPLE_STUDENTS[0];
      setRecommendation(buildFallbackRecommendation(firstStudent, studentLogs));
    }
    void syncFromStorage();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSelectStudent = async (studentId: string) => {
    setActiveStudentId(studentId);
    const studentLogs = await fetchLearningLogs(studentId);
    setLogs(studentLogs);
    const target = students.find((s) => s.id === studentId);
    if (target) {
      setRecommendation(buildFallbackRecommendation(target, studentLogs));
    }
  };

  const handleCreateStudent = async (
    name: string,
    grade: DifficultyLevel,
    emoji: string
  ) => {
    const created = await createQuickStudentProfile(name, grade, emoji);
    setStudents((prev) => [created, ...prev]);
    setActiveStudentId(created.id);
    setLogs([]);
    setRecommendation(buildFallbackRecommendation(created, []));
    showToast(`${emoji} ${created.name} 캐릭터가 만들어졌어요!`);
  };

  const handleGoogleLogin = async () => {
    const res = await signInWithGoogleOptional();
    if (res.ok && res.profile) {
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
    }
    showToast(res.message);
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
    showToast(`난이도가 "${level}"(으)로 바뀌었어요!`);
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

  // 학습 완료 시 XP 적립 + 레벨업/배지 축하 모달 표시
  const applyActivityWithCelebration = (
    prevStudent: StudentProfile,
    updatedStudent: StudentProfile,
    savedLog: LearningLog,
    title: string,
    subtitle: string,
    newBadge?: string
  ) => {
    const prevLv = getLevelInfo(prevStudent.totalXp).level;
    const nextLvInfo = getLevelInfo(updatedStudent.totalXp);

    setStudents((prev) =>
      prev.map((s) => (s.id === updatedStudent.id ? updatedStudent : s))
    );
    setLogs((prev) => [savedLog, ...prev]);
    setRecommendation(buildFallbackRecommendation(updatedStudent, [savedLog, ...logs]));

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
  };

  const handleCompleteQuiz = async ({
    passage,
    correctCount,
    totalCount,
    wrongTopics,
  }: {
    passage: ReadingPassage;
    correctCount: number;
    totalCount: number;
    wrongTopics: string[];
  }) => {
    const score = Math.round((correctCount / Math.max(1, totalCount)) * 100);
    const prev = currentStudent;
    const { updatedStudent, savedLog, newBadge } = await recordLearningActivity(prev, {
      activityType: 'reading',
      targetId: passage.id,
      targetTitle: passage.title,
      category: passage.category,
      xpEarned: passage.xpReward,
      score,
      correctCount,
      totalCount,
      wrongTopics,
    });
    applyActivityWithCelebration(
      prev,
      updatedStudent,
      savedLog,
      '오늘의 글 읽기 완료!',
      `"${passage.title}" 퀴즈 정답률 ${score}% 달성!`,
      newBadge
    );
  };

  const handleCompleteTrivia = async (card: TriviaCard) => {
    const prev = currentStudent;
    const { updatedStudent, savedLog, newBadge } = await recordLearningActivity(prev, {
      activityType: 'trivia',
      targetId: card.id,
      targetTitle: card.title,
      category: card.subject,
      xpEarned: card.xpReward,
    });
    applyActivityWithCelebration(
      prev,
      updatedStudent,
      savedLog,
      '교과 상식 쏙!',
      `"${card.title}" 상식을 내 것으로 만들었어요!`,
      newBadge
    );
  };

  const handleDebateVote = async (topicId: string, stance: '찬성' | '반대') => {
    const res = await submitDebateVote(topicId, stance);
    setDebateVotes(res.votes);
    setUserVotes(res.userVotes);
    showToast(`👍 "${stance}"에 소중한 한 표를 보탰어요!`);
  };

  const handleDebateComment = async (
    topicId: string,
    stance: '찬성' | '반대',
    content: string
  ) => {
    const newComment = await submitDebateComment({
      topicId,
      authorName: `${currentStudent.name}(${currentStudent.grade.split('(')[0]})`,
      stance,
      content,
    });
    setDebateComments((prev) => [newComment, ...prev]);

    const prev = currentStudent;
    const { updatedStudent, savedLog, newBadge } = await recordLearningActivity(prev, {
      activityType: 'debate',
      targetId: `${topicId}-${Date.now()}`,
      targetTitle: `토론 의견 남기기 (${stance})`,
      category: '사회·시사',
      xpEarned: 15,
    });
    applyActivityWithCelebration(
      prev,
      updatedStudent,
      savedLog,
      '멋진 토론 의견 등록!',
      '내 생각을 또박또박 표현해 보았어요!',
      newBadge
    );
  };

  const handleCompleteCareer = async (career: CareerProfile) => {
    const prev = currentStudent;
    const { updatedStudent, savedLog, newBadge } = await recordLearningActivity(prev, {
      activityType: 'career',
      targetId: career.id,
      targetTitle: `${career.title} 인터뷰 탐구`,
      category: career.recommendedTopic,
      xpEarned: career.xpReward,
    });
    applyActivityWithCelebration(
      prev,
      updatedStudent,
      savedLog,
      '미래 직업 탐구 완료!',
      `${career.title} 멘토의 이야기를 만나 보았어요!`,
      newBadge
    );
  };

  const handleCompleteCrossword = async (puzzle: CrosswordPuzzle) => {
    const prev = currentStudent;
    const { updatedStudent, savedLog, newBadge } = await recordLearningActivity(prev, {
      activityType: 'crossword',
      targetId: puzzle.id,
      targetTitle: puzzle.title,
      category: '십자말풀이',
      xpEarned: puzzle.xpReward,
    });
    applyActivityWithCelebration(
      prev,
      updatedStudent,
      savedLog,
      '십자말풀이 퍼즐 정복!',
      '배운 어휘와 상식을 완벽하게 복습했어요!',
      newBadge
    );
  };

  // 첫 진입 런처 화면
  if (showWelcome) {
    return (
      <>
        {toastMessage && (
          <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl bg-slate-900 text-white text-xs sm:text-sm font-bold shadow-lg">
            {toastMessage}
          </div>
        )}
        <WelcomeLauncher
          student={currentStudent}
          students={students}
          onSelectStudent={handleSelectStudent}
          onCreateStudent={handleCreateStudent}
          onGoogleLogin={handleGoogleLogin}
          onStartReadingNow={() => {
            setShowWelcome(false);
            setActiveTab('reading');
          }}
          onEnterHome={() => {
            setShowWelcome(false);
            setActiveTab('home');
          }}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col pb-24 lg:pb-12">
      <HeaderNav
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        student={currentStudent}
        onOpenWelcome={() => setShowWelcome(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        storageMode={storageMode}
      />

      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-40 px-5 py-3 rounded-2xl bg-slate-900 text-white text-xs sm:text-sm font-bold shadow-lg">
          {toastMessage}
        </div>
      )}

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 pt-6">
        {activeTab === 'home' && (
          <DashboardView
            student={currentStudent}
            logs={logs}
            recommendation={recommendation}
            loadingRec={loadingRec}
            onRefreshRecommendation={handleRefreshRecommendation}
            onNavigate={setActiveTab}
            onChangeDifficulty={handleChangeDifficulty}
            onToggleInterest={handleToggleInterest}
          />
        )}

        {activeTab === 'reading' && (
          <ReadingView
            passages={passages}
            student={currentStudent}
            onAddPassage={(p) => setPassages((prev) => [p, ...prev])}
            onCompleteQuiz={handleCompleteQuiz}
            onGoNextCorner={() => setActiveTab('trivia')}
          />
        )}

        {activeTab === 'trivia' && (
          <TriviaView
            triviaList={SAMPLE_TRIVIA}
            student={currentStudent}
            onCompleteTrivia={handleCompleteTrivia}
            onGoNextCorner={() => setActiveTab('crossword')}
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
            onCompleteCareer={handleCompleteCareer}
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
      </main>

      <RewardModal celebration={celebration} onClose={() => setCelebration(null)} />

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        storageMode={storageMode}
        onResetDemo={async () => {
          const loaded = await fetchStudentProfiles();
          setStudents(loaded);
          setActiveStudentId(loaded[0].id);
          setLogs([]);
          showToast('로컬 학습 기록이 초기화되었어요.');
        }}
      />
    </div>
  );
}

export default App;
