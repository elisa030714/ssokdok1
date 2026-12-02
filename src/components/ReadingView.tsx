import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileText,
  Lock,
  Sparkles,
  Unlock,
  XCircle,
} from 'lucide-react';
import type {
  DailyRoutineProgress,
  LearningLog,
  QuestionAnswerDetail,
  ReadingPassage,
  StudentProfile,
  TopicCategory,
  VocabAnnotation,
} from '../types/ssokdok';
import { getTodayDateString } from '../data/sampleData';
import {
  fetchQuizExplanationFeedback,
  generateCustomPassage,
} from '../services/openaiService';

interface ReadingViewProps {
  passages: ReadingPassage[];
  logs: LearningLog[];
  selectedPassageId: string;
  onSelectPassageId: (id: string) => void;
  routineProgress: DailyRoutineProgress;
  initialStep?: 'read' | 'vocab' | 'quiz';
  student: StudentProfile;
  onAddPassage: (passage: ReadingPassage) => void;
  onCompleteStep1Read: (passage: ReadingPassage) => Promise<void>;
  onCompleteStep2Vocab: (passage: ReadingPassage, checkedWords: string[]) => Promise<void>;
  onCompleteStep3Quiz: (params: {
    passage: ReadingPassage;
    correctCount: number;
    totalCount: number;
    answers: QuestionAnswerDetail[];
    wrongTopics: string[];
    isReview: boolean;
  }) => Promise<void>;
  onGoExtensionCorner: (tab: 'crossword' | 'debate' | 'career' | 'trivia') => void;
}

const CATEGORIES: TopicCategory[] = [
  '문학·인문',
  '예술·문화',
  '환경·경제',
  '사회·시사',
  '과학·기술',
];

export const ReadingView: React.FC<ReadingViewProps> = ({
  passages,
  logs,
  selectedPassageId,
  onSelectPassageId,
  routineProgress,
  initialStep = 'read',
  student,
  onAddPassage,
  onCompleteStep1Read,
  onCompleteStep2Vocab,
  onCompleteStep3Quiz,
  onGoExtensionCorner,
}) => {
  const currentPassage =
    passages.find((p) => p.id === selectedPassageId) || passages[0];

  const [stepMode, setStepMode] = useState<'read' | 'vocab' | 'quiz' | 'done'>(initialStep);
  const [selectedUnitFilter, setSelectedUnitFilter] = useState<string>('all');
  const [activeVocab, setActiveVocab] = useState<VocabAnnotation | null>(null);
  const [checkedWords, setCheckedWords] = useState<string[]>([]);
  const [showActivities, setShowActivities] = useState(false);
  const [showStandards, setShowStandards] = useState(false);

  // AI 보조 지문 생성 서랍
  const [showAIBox, setShowAIBox] = useState(false);
  const [aiCategory, setAiCategory] = useState<TopicCategory>(
    student.interests[0] || '문학·인문'
  );
  const [aiKeyword, setAiKeyword] = useState('');
  const [generating, setGenerating] = useState(false);

  // 3단계 맥락 퀴즈 상태
  const [quizIndex, setQuizIndex] = useState(0);
  const [currentInput, setCurrentInput] = useState('');
  const [answerChecked, setAnswerChecked] = useState(false);
  const [hasRetriedCurrent, setHasRetriedCurrent] = useState(false);
  const [retryNotice, setRetryNotice] = useState(false);
  const [answerRecords, setAnswerRecords] = useState<QuestionAnswerDetail[]>([]);
  const [aiTutorTip, setAiTutorTip] = useState<string | null>(null);
  const [loadingTip, setLoadingTip] = useState(false);
  const [saving, setSaving] = useState(false);

  if (!currentPassage) return null;

  // 단원 필터 목록 추출
  const unitTabs = Array.from(
    new Map(
      passages
        .filter((p) => p.unitNumber > 0)
        .map((p) => [p.unitId, `${p.unitNumber}단원 ${p.unitConcept}`])
    ).entries()
  );

  const visiblePassages =
    selectedUnitFilter === 'all'
      ? passages
      : passages.filter((p) => p.unitId === selectedUnitFilter);

  const handleSelectPassage = (id: string) => {
    onSelectPassageId(id);
    setStepMode('read');
    setActiveVocab(null);
    setCheckedWords([]);
    setQuizIndex(0);
    setCurrentInput('');
    setAnswerChecked(false);
    setHasRetriedCurrent(false);
    setRetryNotice(false);
    setAnswerRecords([]);
    setAiTutorTip(null);
  };

  const handleTapVocab = (vocab: VocabAnnotation) => {
    setActiveVocab(vocab);
    if (!checkedWords.includes(vocab.word)) {
      setCheckedWords((prev) => [...prev, vocab.word]);
    }
  };

  const handleGenerateAI = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    try {
      const created = await generateCustomPassage(aiCategory, student.grade, aiKeyword);
      onAddPassage(created);
      handleSelectPassage(created.id);
      setShowAIBox(false);
      setAiKeyword('');
    } finally {
      setGenerating(false);
    }
  };

  const renderHighlightedText = (text: string, vocabList: VocabAnnotation[]) => {
    if (!vocabList || vocabList.length === 0) return text;
    const escapedWords = vocabList
      .map((v) => v.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .filter(Boolean);
    if (escapedWords.length === 0) return text;

    const regex = new RegExp(`(${escapedWords.join('|')})`, 'g');
    const parts = text.split(regex);

    return parts.map((part, idx) => {
      const matched = vocabList.find((v) => v.word === part);
      if (!matched) return <React.Fragment key={idx}>{part}</React.Fragment>;

      const colorClass =
        matched.type === '한자어'
          ? 'bg-amber-100 text-amber-950 border-amber-400'
          : matched.type === '비유'
          ? 'bg-violet-100 text-violet-950 border-violet-400'
          : 'bg-emerald-100 text-emerald-950 border-emerald-400';

      return (
        <button
          key={idx}
          type="button"
          onClick={() => handleTapVocab(matched)}
          className={`inline-block mx-0.5 px-2 py-0.5 rounded-xl border-b-2 font-extrabold transition-transform hover:scale-105 cursor-pointer ${colorClass}`}
        >
          {part}
        </button>
      );
    });
  };

  // 1단계 완료 -> 2단계(어휘·한자어 확인) 이동
  const handleFinishStep1 = async () => {
    await onCompleteStep1Read(currentPassage);
    if (currentPassage.vocabList.length > 0 && !activeVocab) {
      setActiveVocab(currentPassage.vocabList[0]);
      setCheckedWords((prev) =>
        prev.includes(currentPassage.vocabList[0].word)
          ? prev
          : [...prev, currentPassage.vocabList[0].word]
      );
    }
    setStepMode('vocab');
  };

  // 2단계 완료 -> 3단계(맥락 이해 퀴즈) 이동
  const handleFinishStep2 = async () => {
    await onCompleteStep2Vocab(currentPassage, checkedWords);
    setStepMode('quiz');
    setQuizIndex(0);
    setCurrentInput('');
    setAnswerChecked(false);
    setHasRetriedCurrent(false);
    setRetryNotice(false);
    setAnswerRecords([]);
    setAiTutorTip(null);
  };

  const currentQuiz = currentPassage.quizzes[quizIndex];
  const normalizedUser = currentInput.trim().replace(/\s+/g, '').toLowerCase();
  const normalizedRight = (currentQuiz?.correctAnswer || '')
    .trim()
    .replace(/\s+/g, '')
    .toLowerCase();
  const isCurrentRight = normalizedUser.length > 0 && normalizedUser === normalizedRight;

  const handleCheckSingleQuestion = () => {
    if (!currentQuiz || !currentInput.trim() || answerChecked) return;

    // 첫 번째 시도에서 틀렸을 때: 바로 정답/해설/경험치를 주지 않고 다시 풀어볼 기회 제공
    if (!isCurrentRight && !hasRetriedCurrent) {
      setHasRetriedCurrent(true);
      setRetryNotice(true);
      return;
    }

    setRetryNotice(false);
    setAnswerChecked(true);
    setAiTutorTip(null);

    const detail: QuestionAnswerDetail = {
      questionId: currentQuiz.id,
      question: currentQuiz.question,
      selectedAnswer: currentInput.trim(),
      correctAnswer: currentQuiz.correctAnswer,
      isCorrect: isCurrentRight,
    };
    setAnswerRecords((prev) => [...prev, detail]);
  };

  const handleAskAITutor = async () => {
    if (!currentQuiz) return;
    setLoadingTip(true);
    const tip = await fetchQuizExplanationFeedback({
      passageTitle: currentPassage.title,
      question: currentQuiz.question,
      selectedAnswer: currentInput.trim(),
      correctAnswer: currentQuiz.correctAnswer,
      baseExplanation: currentQuiz.explanation,
    });
    setAiTutorTip(tip);
    setLoadingTip(false);
  };

  const handleNextOrFinishQuiz = async () => {
    if (quizIndex + 1 < currentPassage.quizzes.length) {
      setQuizIndex((i) => i + 1);
      setCurrentInput('');
      setAnswerChecked(false);
      setHasRetriedCurrent(false);
      setRetryNotice(false);
      setAiTutorTip(null);
    } else {
      setSaving(true);
      const finalCorrectCount = answerRecords.filter((r) => r.isCorrect).length;
      const wrongTopics = answerRecords
        .filter((r) => !r.isCorrect)
        .map((r) => r.question.slice(0, 20));

      await onCompleteStep3Quiz({
        passage: currentPassage,
        correctCount: finalCorrectCount,
        totalCount: currentPassage.quizzes.length,
        answers: answerRecords,
        wrongTopics,
        isReview: isReviewMode,
      });
      setSaving(false);
      setStepMode('done');
    }
  };

  const todayStr = getTodayDateString();
  const passageQuizLogs = logs.filter(
    (l) => l.contentId === currentPassage.id && l.step === '어휘퀴즈'
  );
  const solvedTodayLog = passageQuizLogs.find((l) => l.createdAt.startsWith(todayStr));
  const wasCompletedBefore =
    student.completedIds.includes(currentPassage.id) || passageQuizLogs.length > 0;
  const isSolvedToday = Boolean(solvedTodayLog);
  const isReviewMode = wasCompletedBefore && !isSolvedToday;
  const effectiveXp = isReviewMode ? 10 : currentPassage.xpReward;

  const allVocabChecked = currentPassage.vocabList.every((v) =>
    checkedWords.includes(v.word)
  );
  const remainingVocabCount = currentPassage.vocabList.filter(
    (v) => !checkedWords.includes(v.word)
  ).length;

  const unlearnedPassages = passages.filter(
    (p) => !student.completedIds.includes(p.id) && p.id !== currentPassage.id
  );

  const handleOpenNextUnlearnedPassage = () => {
    if (unlearnedPassages.length > 0) {
      const randomIdx = Math.floor(Math.random() * unlearnedPassages.length);
      handleSelectPassage(unlearnedPassages[randomIdx].id);
      return;
    }
    const otherPassages = passages.filter((p) => p.id !== currentPassage.id);
    if (otherPassages.length > 0) {
      handleSelectPassage(otherPassages[0].id);
    } else {
      setStepMode('read');
    }
  };

  const isThisPassageStep1Done =
    routineProgress.step1ReadDone && routineProgress.passageId === currentPassage.id;
  const isThisPassageStep2Done =
    routineProgress.step2VocabDone && routineProgress.passageId === currentPassage.id;
  const isAll3StepsUnlocked =
    routineProgress.step1ReadDone &&
    routineProgress.step2VocabDone &&
    routineProgress.step3QuizDone;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* 1. 『북돋움』 단원·차시 선택 바 */}
      <div className="bg-white rounded-[28px] p-4 sm:p-5 border-2 border-[#e7e2d3] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-lg">
              📘 {currentPassage.sourceOrgTitle}
            </span>
            <h1 className="text-base sm:text-lg font-black text-slate-900 mt-1">
              단원별 지문 선택 · 5분 기본 루틴 (1~3단계)
            </h1>
          </div>
          <button
            onClick={() => setShowAIBox((v) => !v)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-extrabold cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI 맞춤 보조 지문 생성</span>
          </button>
        </div>

        {/* 단원 필터 칩 */}
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setSelectedUnitFilter('all')}
            className={`px-3 py-1 rounded-xl text-xs font-extrabold cursor-pointer ${
              selectedUnitFilter === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            전체 단원
          </button>
          {unitTabs.map(([unitId, label]) => (
            <button
              key={unitId}
              onClick={() => setSelectedUnitFilter(unitId)}
              className={`px-3 py-1 rounded-xl text-xs font-extrabold cursor-pointer ${
                selectedUnitFilter === unitId
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* 지문 가로 목록 */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {visiblePassages.map((p) => {
            const selected = p.id === currentPassage.id;
            const pSolvedToday = logs.some(
              (l) =>
                l.contentId === p.id &&
                l.step === '어휘퀴즈' &&
                l.createdAt.startsWith(todayStr)
            );
            const done = student.completedIds.includes(p.id);
            return (
              <button
                key={p.id}
                onClick={() => handleSelectPassage(p.id)}
                className={`shrink-0 text-left px-4 py-2.5 rounded-2xl border-2 transition-all max-w-[250px] cursor-pointer ${
                  selected
                    ? 'bg-emerald-50 border-emerald-500'
                    : 'bg-[#faf8f2] border-transparent hover:border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5 text-[11px] font-extrabold text-emerald-700">
                  <span>
                    {p.unitNumber > 0 ? `${p.unitNumber}단원 · ${p.stageNumber}단계` : 'AI 보충'}
                  </span>
                  {pSolvedToday ? (
                    <span className="px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px]">
                      오늘 완료
                    </span>
                  ) : done ? (
                    <span className="px-1.5 py-0.5 rounded-md bg-sky-100 text-sky-800 text-[10px]">
                      복습 +10XP
                    </span>
                  ) : null}
                </div>
                <p className="font-extrabold text-xs sm:text-sm text-slate-900 truncate mt-0.5">
                  {p.title}
                </p>
              </button>
            );
          })}
        </div>

        {showAIBox && (
          <form
            onSubmit={handleGenerateAI}
            className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200 flex flex-col sm:flex-row gap-2"
          >
            <select
              value={aiCategory}
              onChange={(e) => setAiCategory(e.target.value as TopicCategory)}
              className="text-xs font-extrabold px-3 py-2.5 rounded-xl bg-white border border-sky-200"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              type="text"
              value={aiKeyword}
              onChange={(e) => setAiKeyword(e.target.value)}
              placeholder="보충 학습할 주제어 (예: 생물다양성, 다수결, 감사)"
              className="flex-1 text-xs px-3 py-2.5 rounded-xl bg-white border border-sky-200 font-semibold"
            />
            <button
              type="submit"
              disabled={generating}
              className="px-4 py-2.5 rounded-xl bg-sky-600 text-white text-xs font-extrabold cursor-pointer disabled:opacity-50"
            >
              {generating ? '생성 중...' : '보조 지문 만들기'}
            </button>
          </form>
        )}
      </div>

      {/* 2. 순차 학습 1~3단계 진행 스텝 바 (잠금/해제 표시) */}
      <div className="grid grid-cols-3 gap-2.5">
        <button
          onClick={() => setStepMode('read')}
          className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
            stepMode === 'read'
              ? 'bg-emerald-600 text-white border-emerald-600'
              : routineProgress.step1ReadDone
              ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
              : 'bg-white text-slate-700 border-[#e7e2d3]'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-black">
            <span>필수 1단계</span>
            {routineProgress.step1ReadDone && <CheckCircle2 className="w-4 h-4" />}
          </div>
          <p className="text-xs sm:text-sm font-black mt-0.5">📖 짧은 글 읽기</p>
        </button>

        <button
          onClick={() => {
            if (isThisPassageStep1Done || routineProgress.step1ReadDone) {
              setStepMode('vocab');
            }
          }}
          disabled={!isThisPassageStep1Done && !routineProgress.step1ReadDone}
          className={`p-3.5 rounded-2xl border-2 text-left transition-all ${
            stepMode === 'vocab'
              ? 'bg-amber-500 text-white border-amber-500 cursor-pointer'
              : routineProgress.step2VocabDone
              ? 'bg-amber-50 text-amber-900 border-amber-300 cursor-pointer'
              : isThisPassageStep1Done || routineProgress.step1ReadDone
              ? 'bg-white text-slate-700 border-[#e7e2d3] cursor-pointer'
              : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-black">
            <span>필수 2단계</span>
            {routineProgress.step2VocabDone ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : !isThisPassageStep1Done && !routineProgress.step1ReadDone ? (
              <Lock className="w-3.5 h-3.5" />
            ) : null}
          </div>
          <p className="text-xs sm:text-sm font-black mt-0.5">🔍 어휘·한자어 확인</p>
        </button>

        <button
          onClick={() => {
            if (isThisPassageStep2Done || routineProgress.step2VocabDone) {
              setStepMode('quiz');
            }
          }}
          disabled={!isThisPassageStep2Done && !routineProgress.step2VocabDone}
          className={`p-3.5 rounded-2xl border-2 text-left transition-all ${
            stepMode === 'quiz' || stepMode === 'done'
              ? 'bg-teal-600 text-white border-teal-600 cursor-pointer'
              : routineProgress.step3QuizDone
              ? 'bg-teal-50 text-teal-900 border-teal-300 cursor-pointer'
              : isThisPassageStep2Done || routineProgress.step2VocabDone
              ? 'bg-white text-slate-700 border-[#e7e2d3] cursor-pointer'
              : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-black">
            <span>필수 3단계</span>
            {routineProgress.step3QuizDone ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : !isThisPassageStep2Done && !routineProgress.step2VocabDone ? (
              <Lock className="w-3.5 h-3.5" />
            ) : null}
          </div>
          <p className="text-xs sm:text-sm font-black mt-0.5">✏️ 맥락 이해 퀴즈</p>
        </button>
      </div>

      {/* ==================== 1단계: 짧은 글 읽기 ==================== */}
      {stepMode === 'read' && (
        <article className="bg-white rounded-[32px] p-6 sm:p-8 border-2 border-[#e7e2d3] space-y-6 shadow-xs">
          {/* 단원 헤더 및 성취기준 토글 */}
          <div className="space-y-2.5 border-b-2 border-slate-100 pb-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
              <span className="px-3 py-1 rounded-xl bg-emerald-100 text-emerald-800">
                {currentPassage.unitNumber > 0
                  ? `${currentPassage.unitNumber}단원 '${currentPassage.unitConcept}' (${currentPassage.sessions})`
                  : '맞춤 보충'}
              </span>
              <span className="px-3 py-1 rounded-xl bg-amber-100 text-amber-900">
                {currentPassage.stageName}
              </span>
              <button
                type="button"
                onClick={() => setShowStandards((v) => !v)}
                className="ml-auto inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <span>성취기준·학습목표 {showStandards ? '접기' : '보기'}</span>
                {showStandards ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-snug">
              {currentPassage.title}
            </h2>
            <p className="text-sm font-semibold text-slate-500">{currentPassage.subtitle}</p>

            {showStandards && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs text-slate-700">
                <p className="font-extrabold text-slate-900">🎯 단원 학습 목표</p>
                <ul className="list-disc pl-4 space-y-1">
                  {currentPassage.learningObjectives.map((obj, idx) => (
                    <li key={idx}>{obj}</li>
                  ))}
                </ul>
                <p className="font-extrabold text-slate-900 pt-1">📌 관련 성취기준</p>
                <ul className="space-y-1">
                  {currentPassage.standards.map((std) => (
                    <li key={std.code}>
                      <span className="font-extrabold text-emerald-700">[{std.code}]</span>{' '}
                      {std.description}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* 지문 본문 카드 (각 하위 지문별 제목 + 본문 + 원문 출처 명확 표기!) */}
          <div className="space-y-5">
            {currentPassage.subPassages && currentPassage.subPassages.length > 0 ? (
              currentPassage.subPassages.map((sub) => (
                <div
                  key={sub.id}
                  className="p-5 sm:p-6 rounded-3xl bg-[#faf8f2] border border-[#e7e2d3] space-y-3"
                >
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg bg-emerald-600 text-white text-xs font-black">
                      {sub.label}
                    </span>
                    <h3 className="font-extrabold text-base sm:text-lg text-slate-900">
                      {sub.title}
                    </h3>
                  </div>

                  <div className="space-y-3 reading-prose text-base sm:text-[18px] text-slate-800 font-medium">
                    {sub.text
                      .split('\n')
                      .filter(Boolean)
                      .map((para, i) => (
                        <p key={i}>
                          {renderHighlightedText(para, currentPassage.vocabList)}
                        </p>
                      ))}
                  </div>

                  {/* 원문 출처 표기 */}
                  <div className="pt-2 border-t border-[#e7e2d3] flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span>📖 원문 출처: {sub.source}</span>
                    <span>수록: {currentPassage.sourceOrgTitle}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="space-y-4 reading-prose text-lg text-slate-800">
                {currentPassage.paragraphs.map((para, idx) => (
                  <p key={idx}>{renderHighlightedText(para, currentPassage.vocabList)}</p>
                ))}
              </div>
            )}
          </div>

          {/* 단어 즉시 미리보기 팝업 */}
          {activeVocab && (
            <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-black text-base text-slate-900">{activeVocab.word}</span>
                <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-white text-amber-800">
                  {activeVocab.type}
                </span>
                {activeVocab.hanja && (
                  <span className="text-xs font-bold text-amber-900">
                    {activeVocab.hanja} ({activeVocab.hanjaMeaning})
                  </span>
                )}
              </div>
              <p className="text-sm font-semibold text-slate-800">{activeVocab.meaning}</p>
            </div>
          )}

          {/* 북돋움 활동지 질문 & 예시 답안 보기 토글 */}
          {currentPassage.bukdodumActivities.length > 0 && (
            <div className="rounded-2xl border border-slate-200 overflow-hidden">
              <button
                type="button"
                onClick={() => setShowActivities((v) => !v)}
                className="w-full px-4 py-3 bg-slate-50 hover:bg-slate-100 flex items-center justify-between text-xs sm:text-sm font-extrabold text-slate-700 cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-emerald-600" />
                  『북돋움』 생각 넓히기 질문 & 예시 답안 ({currentPassage.bukdodumActivities.length}문항)
                </span>
                {showActivities ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              {showActivities && (
                <div className="p-4 bg-white space-y-3 divide-y divide-slate-100">
                  {currentPassage.bukdodumActivities.map((act) => (
                    <div key={act.no} className="pt-2.5 first:pt-0 space-y-1">
                      <p className="text-xs sm:text-sm font-bold text-slate-900">
                        활동 {act.no}. {act.question}
                      </p>
                      <p className="text-xs text-emerald-800 bg-emerald-50/80 px-3 py-2 rounded-xl">
                        <strong>예시 답안:</strong> {act.sampleAnswer}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <button
            onClick={handleFinishStep1}
            className="btn-3d w-full py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-lg shadow-[0_5px_0_#15803d] flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>1단계 읽기 완료! 2단계 어휘·한자어 확인하기</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </article>
      )}

      {/* ==================== 2단계: 어휘·맥락/한자어 확인 ==================== */}
      {stepMode === 'vocab' && (
        <section className="bg-white rounded-[32px] p-6 sm:p-8 border-2 border-[#e7e2d3] space-y-6 shadow-xs">
          <div className="space-y-1">
            <span className="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900">
              필수 2단계 · 어휘 · 한자어 어원 · 비유 표현
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 pt-1">
              방금 읽은 글의 핵심 어휘를 하나씩 확인해 보세요!
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-semibold">
              단어 카드를 터치해 뜻과 한자 풀이를 살펴본 뒤 3단계 퀴즈로 넘어가요. (확인한 어휘:{' '}
              {checkedWords.length}/{currentPassage.vocabList.length})
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {currentPassage.vocabList.map((vocab) => {
              const seen = checkedWords.includes(vocab.word);
              return (
                <div
                  key={vocab.word}
                  onClick={() => handleTapVocab(vocab)}
                  className={`p-5 rounded-3xl border-2 transition-all cursor-pointer space-y-2 ${
                    seen
                      ? 'bg-amber-50/70 border-amber-400'
                      : 'bg-[#faf8f2] border-[#e7e2d3] hover:border-amber-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-black text-slate-900">{vocab.word}</span>
                      <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-lg bg-white border border-slate-200 text-slate-700">
                        {vocab.type}
                      </span>
                    </div>
                    {seen ? (
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" /> 확인됨
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-amber-700">터치해 확인</span>
                    )}
                  </div>

                  {vocab.hanja && (
                    <p className="text-xs font-extrabold text-amber-900 bg-white px-3 py-1.5 rounded-xl border border-amber-200">
                      한자 풀이: {vocab.hanja} ({vocab.hanjaMeaning})
                    </p>
                  )}

                  <p className="text-sm font-bold text-slate-800 leading-relaxed">{vocab.meaning}</p>
                  <p className="text-xs text-slate-500 bg-white/80 p-2.5 rounded-xl">
                    예문: {vocab.example}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="space-y-2 pt-2">
            {!allVocabChecked && (
              <p className="text-xs font-extrabold text-amber-700 text-center">
                🔒 아직 확인하지 않은 단어가 {remainingVocabCount}개 있어요! 위의 모든 단어 카드를 터치해 주세요.
              </p>
            )}
            <button
              disabled={!allVocabChecked}
              onClick={() => {
                if (!allVocabChecked) return;
                void handleFinishStep2();
              }}
              className="btn-3d w-full py-4 rounded-2xl bg-amber-500 hover:bg-amber-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-black text-lg shadow-[0_5px_0_#b45309] disabled:shadow-none flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
            >
              <BookOpen className="w-5 h-5" />
              <span>
                {allVocabChecked
                  ? '2단계 어휘 확인 완료! 3단계 맥락 퀴즈 풀기 ▶'
                  : `모든 어휘(${checkedWords.length}/${currentPassage.vocabList.length})를 확인하면 열려요`}
              </span>
            </button>
          </div>
        </section>
      )}

      {/* ==================== 3단계: 오늘 이미 푼 지문이면 풀이 결과 확인 전용 뷰 ==================== */}
      {stepMode === 'quiz' && isSolvedToday && solvedTodayLog && (
        <section className="bg-white rounded-[32px] p-6 sm:p-8 border-2 border-emerald-300 space-y-5 shadow-xs">
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
            <span className="text-xs font-black text-emerald-800">
              ✅ 오늘 이미 학습을 마친 지문이에요!
            </span>
            <h2 className="text-lg sm:text-xl font-black text-slate-900">
              오늘 푼 과정 확인하기 (점수: {solvedTodayLog.score ?? 100}% · {solvedTodayLog.correctCount ?? 0}/{solvedTodayLog.totalQuestions}문항)
            </h2>
            <p className="text-xs text-slate-600 font-semibold">
              학습 당일에는 문제를 다시 풀 수 없어요. 다른 날에 다시 오면 '복습하기(+10 XP)'로 풀 수 있어요!
            </p>
          </div>

          <div className="space-y-3">
            {currentPassage.quizzes.map((q, idx) => {
              const recorded = solvedTodayLog.answers?.find((a) => a.questionId === q.id);
              return (
                <div
                  key={q.id}
                  className="p-4 rounded-2xl bg-[#faf8f2] border border-[#e7e2d3] space-y-2"
                >
                  <p className="text-xs sm:text-sm font-bold text-slate-500">
                    Q{idx + 1}. {q.question}
                  </p>
                  {recorded && (
                    <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
                      <span
                        className={`px-2.5 py-1 rounded-lg ${
                          recorded.isCorrect
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        내 답: {recorded.selectedAnswer} ({recorded.isCorrect ? '정답' : '오답'})
                      </span>
                      {!recorded.isCorrect && (
                        <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-800">
                          정답: {recorded.correctAnswer}
                        </span>
                      )}
                    </div>
                  )}
                  <p className="text-sm sm:text-base font-extrabold text-slate-900 bg-white p-3.5 rounded-xl border border-emerald-200 leading-relaxed">
                    💡 해설: {q.explanation}
                  </p>
                </div>
              );
            })}
          </div>

          <button
            onClick={handleOpenNextUnlearnedPassage}
            className="btn-3d w-full py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-base shadow-[0_4px_0_#15803d] cursor-pointer"
          >
            {unlearnedPassages.length > 0
              ? `아직 안 읽은 『북돋움』 지문 도전하기 (${unlearnedPassages.length}편 남음) ▶`
              : '다른 단원 지문 보러 가기 ▶'}
          </button>
        </section>
      )}

      {/* ==================== 3단계: 맥락 이해 퀴즈 & 해설 ==================== */}
      {stepMode === 'quiz' && !isSolvedToday && currentQuiz && (
        <section className="bg-white rounded-[32px] p-6 sm:p-8 border-2 border-[#e7e2d3] space-y-6 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="text-xs font-black text-teal-800 bg-teal-100 px-3 py-1 rounded-xl">
              {isReviewMode ? '🔄 복습하기 (+10 XP)' : '필수 3단계 · 맥락 퀴즈'}
            </span>
            <div className="flex-1 h-3.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-teal-500 rounded-full transition-all duration-300"
                style={{
                  width: `${Math.round(((quizIndex + 1) / currentPassage.quizzes.length) * 100)}%`,
                }}
              />
            </div>
            <span className="text-xs font-black text-teal-700">
              {quizIndex + 1} / {currentPassage.quizzes.length}
            </span>
          </div>

          {/* 정답 확인 후에는 문제 글씨를 작게 줄여 정답 해설이 훨씬 돋보이게 구성 */}
          <h2
            className={`leading-snug transition-all ${
              answerChecked
                ? 'text-sm sm:text-base font-bold text-slate-500'
                : 'text-xl sm:text-2xl font-black text-slate-900'
            }`}
          >
            Q{quizIndex + 1}. {currentQuiz.question}
          </h2>

          {currentQuiz.type === 'choice' && currentQuiz.options && (
            <div className="space-y-2.5">
              {currentQuiz.options.map((opt, i) => {
                const selected = currentInput === opt;
                return (
                  <button
                    key={opt}
                    disabled={answerChecked}
                    onClick={() => setCurrentInput(opt)}
                    className={`w-full text-left p-4 rounded-2xl border-2 font-bold text-sm sm:text-base transition-all cursor-pointer flex items-center gap-3 ${
                      selected
                        ? 'bg-teal-50 border-teal-500 text-teal-950'
                        : 'bg-[#faf8f2] border-[#e7e2d3] text-slate-800 hover:bg-white'
                    }`}
                  >
                    <span className="w-7 h-7 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-xs font-black shrink-0">
                      {i + 1}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          )}

          {currentQuiz.type === 'ox' && (
            <div className="grid grid-cols-2 gap-4">
              {(['O', 'X'] as const).map((ox) => {
                const selected = currentInput === ox;
                return (
                  <button
                    key={ox}
                    disabled={answerChecked}
                    onClick={() => setCurrentInput(ox)}
                    className={`py-8 rounded-3xl border-2 font-black text-4xl transition-all cursor-pointer ${
                      selected
                        ? ox === 'O'
                          ? 'bg-emerald-500 text-white border-emerald-600'
                          : 'bg-rose-500 text-white border-rose-600'
                        : 'bg-[#faf8f2] border-[#e7e2d3] text-slate-700 hover:bg-white'
                    }`}
                  >
                    {ox}
                  </button>
                );
              })}
            </div>
          )}

          {currentQuiz.type === 'short' && (
            <input
              type="text"
              disabled={answerChecked}
              value={currentInput}
              onChange={(e) => setCurrentInput(e.target.value)}
              placeholder="정답 단어를 입력해 보세요!"
              className="w-full text-lg font-extrabold px-5 py-4 rounded-2xl border-2 border-slate-300 bg-[#faf8f2] focus:bg-white focus:outline-none focus:border-teal-500"
            />
          )}

          {/* 첫 시도 오답 시 다시 풀기 안내 배너 */}
          {retryNotice && !answerChecked && (
            <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-950 space-y-1">
              <p className="font-black text-base">
                앗, 조금 아쉬워요! 한 번 더 생각해 보고 다시 풀어 볼까요? 💪
              </p>
              <p className="text-xs sm:text-sm font-bold text-amber-800">
                위에서 다른 답을 고르거나 입력한 뒤 '다시 정답 확인하기!'를 눌러 주세요.
              </p>
            </div>
          )}

          {/* 해설 확인 및 AI 보충 설명 (문제보다 크게 강조!) */}
          {answerChecked && (
            <div
              className={`p-6 rounded-3xl border-2 space-y-3.5 shadow-sm ${
                isCurrentRight
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                  : 'bg-rose-50 border-rose-400 text-rose-950'
              }`}
            >
              <div className="flex items-start gap-3">
                {isCurrentRight ? (
                  <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-7 h-7 text-rose-600 shrink-0 mt-0.5" />
                )}
                <div className="space-y-2">
                  <p className="font-black text-xl sm:text-2xl">
                    {isCurrentRight
                      ? '딩동댕! 정답이에요! 🎉'
                      : `아차! 정답은 "${currentQuiz.correctAnswer}"입니다.`}
                  </p>
                  <p className="text-base sm:text-lg font-extrabold leading-relaxed bg-white/85 p-4 rounded-2xl border border-white">
                    💡 정답 해설: {currentQuiz.explanation}
                  </p>
                </div>
              </div>

              <div className="pl-10">
                {!aiTutorTip ? (
                  <button
                    type="button"
                    onClick={handleAskAITutor}
                    disabled={loadingTip}
                    className="inline-flex items-center gap-1 text-xs font-extrabold px-3 py-1.5 rounded-xl bg-white/80 hover:bg-white text-sky-800 border border-sky-200 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-sky-600" />
                    <span>{loadingTip ? '선생님이 설명 준비 중...' : 'AI 선생님 보충 해설 듣기'}</span>
                  </button>
                ) : (
                  <p className="text-sm font-semibold bg-white/90 text-slate-800 p-3.5 rounded-xl border border-sky-200">
                    🤖 <strong>AI 보충 해설:</strong> {aiTutorTip}
                  </p>
                )}
              </div>
            </div>
          )}

          {!answerChecked ? (
            <button
              onClick={handleCheckSingleQuestion}
              disabled={!currentInput.trim()}
              className="btn-3d w-full py-4 rounded-2xl bg-teal-600 hover:bg-teal-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-black text-lg shadow-[0_5px_0_#0f766e] disabled:shadow-none cursor-pointer"
            >
              {retryNotice ? '다시 정답 확인하기!' : '정답 및 해설 확인하기!'}
            </button>
          ) : (
            <button
              onClick={handleNextOrFinishQuiz}
              disabled={saving}
              className="btn-3d w-full py-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-900 font-black text-lg shadow-[0_5px_0_#d97706] cursor-pointer"
            >
              {saving
                ? '학습 기록 저장 중...'
                : quizIndex + 1 < currentPassage.quizzes.length
                ? '다음 문제 풀기 ▶'
                : `3단계 완료! +${effectiveXp} XP 받고 확장 활동 열기 🔓`}
            </button>
          )}
        </section>
      )}

      {/* ==================== 1~3단계 모두 완료 & 확장 활동 해제 안내 ==================== */}
      {stepMode === 'done' && (
        <section className="bg-white rounded-[32px] p-8 border-2 border-emerald-400 text-center space-y-5 shadow-sm">
          <div className="w-16 h-16 mx-auto rounded-3xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <Unlock className="w-8 h-8" />
          </div>
          <div className="space-y-1.5">
            <span className="text-xs font-black px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
              🔓 5분 기본 루틴 1~3단계 완주 성공!
            </span>
            <h2 className="text-2xl font-black text-slate-900 pt-1">
              자투리 확장 활동이 모두 잠금 해제되었어요!
            </h2>
            <p className="text-sm text-slate-600 font-semibold">
              십자말풀이 미니게임, 찬반 토론 거리, 진로 탐구, 교과 상식을 자유롭게 즐겨 보세요.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
            <button
              onClick={() => onGoExtensionCorner('crossword')}
              className="btn-3d p-4 rounded-2xl bg-violet-50 hover:bg-violet-100 border-2 border-violet-300 text-violet-900 font-black text-xs sm:text-sm space-y-1 cursor-pointer"
            >
              <div className="text-2xl">🧩</div>
              <div>십자말풀이</div>
            </button>
            <button
              onClick={() => onGoExtensionCorner('debate')}
              className="btn-3d p-4 rounded-2xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-300 text-amber-900 font-black text-xs sm:text-sm space-y-1 cursor-pointer"
            >
              <div className="text-2xl">🗣️</div>
              <div>토론 거리</div>
            </button>
            <button
              onClick={() => onGoExtensionCorner('career')}
              className="btn-3d p-4 rounded-2xl bg-rose-50 hover:bg-rose-100 border-2 border-rose-300 text-rose-900 font-black text-xs sm:text-sm space-y-1 cursor-pointer"
            >
              <div className="text-2xl">🧭</div>
              <div>진로 탐구</div>
            </button>
            <button
              onClick={() => onGoExtensionCorner('trivia')}
              className="btn-3d p-4 rounded-2xl bg-sky-50 hover:bg-sky-100 border-2 border-sky-300 text-sky-900 font-black text-xs sm:text-sm space-y-1 cursor-pointer"
            >
              <div className="text-2xl">💡</div>
              <div>교과 상식</div>
            </button>
          </div>

          {isAll3StepsUnlocked && (
            <button
              onClick={handleOpenNextUnlearnedPassage}
              className="text-xs font-extrabold text-emerald-700 hover:text-emerald-900 underline cursor-pointer"
            >
              {unlearnedPassages.length > 0
                ? `다른 『북돋움』 단원 미학습 지문 더 읽어보기 (${unlearnedPassages.length}편 남음)`
                : '다른 『북돋움』 단원 지문 복습하러 가기'}
            </button>
          )}
        </section>
      )}

      {/* 하단 공식 출처 안내 바 */}
      <footer className="p-3.5 rounded-2xl bg-white/80 border border-[#e7e2d3] text-[11px] text-slate-500 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
        <span>
          <strong>교수·학습 자료 출처:</strong> {currentPassage.sourceOrgTitle}
        </span>
        <span>
          <strong>지문 원문 출처:</strong> {currentPassage.primarySource}
        </span>
      </footer>
    </div>
  );
};
