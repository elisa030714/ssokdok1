import { useEffect, useState } from 'react';
import {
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
  StudentProfile,
  TopicCategory,
  TriviaCard,
} from './types/ssokdok';
import {
  fetchDebateData,
  fetchLearningLogs,
  fetchStudentProfiles,
  getStorageMode,
  recordLearningActivity,
  saveStudentProfile,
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

export function App() {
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
  const [recommendation, setRecommendation] = useState<AIRecommendation | null>(null);
  const [loadingRec, setLoadingRec] = useState(false);

  // 설정 모달 & 토스트 알림
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const storageMode = getStorageMode();
  const currentStudent =
    students.find((s) => s.id === activeStudentId) || students[0];

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  };

  // 초기 데이터 로드
  const loadInitialData = async () => {
    const loadedProfiles = await fetchStudentProfiles();
    setStudents(loadedProfiles);

    const targetId = loadedProfiles[0]?.id || SAMPLE_STUDENTS[0].id;
    setActiveStudentId(targetId);

    const [studentLogs, debateData] = await Promise.all([
      fetchLearningLogs(targetId),
      fetchDebateData(),
    ]);
    setLogs(studentLogs);
    setDebateVotes(debateData.votes);
    setDebateComments(debateData.comments);
    setUserVotes(debateData.userVotes);

    const firstStudent = loadedProfiles[0] || SAMPLE_STUDENTS[0];
    setRecommendation(buildFallbackRecommendation(firstStudent, studentLogs));
  };

  useEffect(() => {
    void loadInitialData();
  }, []);

  // 학생 변경 시 해당 학생의 로그 & 추천 로드
  const handleSelectStudent = async (studentId: string) => {
    setActiveStudentId(studentId);
    const studentLogs = await fetchLearningLogs(studentId);
    setLogs(studentLogs);
    const target = students.find((s) => s.id === studentId);
    if (target) {
      setRecommendation(buildFallbackRecommendation(target, studentLogs));
    }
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
    showToast(`읽기 난이도가 "${level}"(으)로 변경되었어요.`);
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

  // 공통 학습 완료 기록 헬퍼
  const applyActivityResult = (updatedStudent: StudentProfile, savedLog: LearningLog) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === updatedStudent.id ? updatedStudent : s))
    );
    setLogs((prev) => [savedLog, ...prev]);
    setRecommendation(buildFallbackRecommendation(updatedStudent, [savedLog, ...logs]));
  };

  // 지문 퀴즈 완료 핸들러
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
    const { updatedStudent, savedLog } = await recordLearningActivity(currentStudent, {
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
    applyActivityResult(updatedStudent, savedLog);
    showToast(`🎉 "${passage.title}" 완료! +${passage.xpReward} XP (정답률 ${score}%)`);
  };

  // 교과 상식 완료 핸들러
  const handleCompleteTrivia = async (card: TriviaCard) => {
    const { updatedStudent, savedLog } = await recordLearningActivity(currentStudent, {
      activityType: 'trivia',
      targetId: card.id,
      targetTitle: card.title,
      category: card.subject,
      xpEarned: card.xpReward,
    });
    applyActivityResult(updatedStudent, savedLog);
    showToast(`💡 교과 상식 "${card.title}" 완료! +${card.xpReward} XP`);
  };

  // 토론 투표 및 의견 작성 핸들러
  const handleDebateVote = async (topicId: string, stance: '찬성' | '반대') => {
    const res = await submitDebateVote(topicId, stance);
    setDebateVotes(res.votes);
    setUserVotes(res.userVotes);
    showToast(`"${stance}" 입장에 투표했습니다!`);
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

    const { updatedStudent, savedLog } = await recordLearningActivity(currentStudent, {
      activityType: 'debate',
      targetId: `${topicId}-${Date.now()}`,
      targetTitle: `토론 의견 작성 (${stance})`,
      category: '토론',
      xpEarned: 15,
    });
    applyActivityResult(updatedStudent, savedLog);
    showToast('💬 멋진 토론 의견이 등록되었어요! +15 XP');
  };

  // 진로 탐구 완료 핸들러
  const handleCompleteCareer = async (career: CareerProfile) => {
    const { updatedStudent, savedLog } = await recordLearningActivity(currentStudent, {
      activityType: 'career',
      targetId: career.id,
      targetTitle: `${career.title} 진로 탐구`,
      category: career.field,
      xpEarned: career.xpReward,
    });
    applyActivityResult(updatedStudent, savedLog);
    showToast(`🧭 "${career.title}" 탐구 완료! +${career.xpReward} XP`);
  };

  // 십자말풀이 완료 핸들러
  const handleCompleteCrossword = async (puzzle: CrosswordPuzzle) => {
    const { updatedStudent, savedLog } = await recordLearningActivity(currentStudent, {
      activityType: 'crossword',
      targetId: puzzle.id,
      targetTitle: puzzle.title,
      category: '십자말풀이',
      xpEarned: puzzle.xpReward,
    });
    applyActivityResult(updatedStudent, savedLog);
    showToast(`🧩 "${puzzle.title}" 정복! +${puzzle.xpReward} XP`);
  };

  return (
    <div className="min-h-screen flex flex-col pb-20 lg:pb-10">
      <HeaderNav
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        student={currentStudent}
        students={students}
        onSelectStudent={handleSelectStudent}
        onOpenSettings={() => setSettingsOpen(true)}
        storageMode={storageMode}
      />

      {/* 상단 토스트 알림 */}
      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-40 px-5 py-3 rounded-2xl bg-slate-900 text-white text-xs sm:text-sm font-bold shadow-lg animate-bounce">
          {toastMessage}
        </div>
      )}

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 pt-6">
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
          />
        )}

        {activeTab === 'trivia' && (
          <TriviaView
            triviaList={SAMPLE_TRIVIA}
            student={currentStudent}
            onCompleteTrivia={handleCompleteTrivia}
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

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        storageMode={storageMode}
        onResetDemo={() => {
          void loadInitialData();
          showToast('로컬 학습 기록이 초기화되었습니다.');
        }}
      />
    </div>
  );
}

export default App;
