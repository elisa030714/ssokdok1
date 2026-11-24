import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type {
  ReadingPassage,
  StudentProfile,
  TopicCategory,
  VocabAnnotation,
} from '../types/ssokdok';
import { generateCustomPassage } from '../services/openaiService';

interface ReadingViewProps {
  passages: ReadingPassage[];
  student: StudentProfile;
  onAddPassage: (passage: ReadingPassage) => void;
  onCompleteQuiz: (params: {
    passage: ReadingPassage;
    correctCount: number;
    totalCount: number;
    wrongTopics: string[];
  }) => Promise<void>;
  onGoNextCorner: () => void;
}

const CATEGORIES: TopicCategory[] = [
  '환경·경제',
  '문학·인문',
  '사회·시사',
  '과학·기술',
  '예술·문화',
];

export const ReadingView: React.FC<ReadingViewProps> = ({
  passages,
  student,
  onAddPassage,
  onCompleteQuiz,
  onGoNextCorner,
}) => {
  const [selectedId, setSelectedId] = useState<string>(passages[0]?.id ?? '');
  const [stepMode, setStepMode] = useState<'read' | 'quiz' | 'done'>('read');
  const [activeVocab, setActiveVocab] = useState<VocabAnnotation | null>(null);
  const [checkedWords, setCheckedWords] = useState<string[]>([]);

  // AI 지문 만들기 서랍 상태 (평소엔 접어서 깔끔하게!)
  const [showAIBox, setShowAIBox] = useState(false);
  const [aiCategory, setAiCategory] = useState<TopicCategory>(
    student.interests[0] || '과학·기술'
  );
  const [aiKeyword, setAiKeyword] = useState('');
  const [generating, setGenerating] = useState(false);

  // 한 문제씩 푸는 듀오링고식 퀴즈 상태
  const [quizIndex, setQuizIndex] = useState(0);
  const [currentInput, setCurrentInput] = useState('');
  const [answerChecked, setAnswerChecked] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongTopics, setWrongTopics] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const currentPassage = passages.find((p) => p.id === selectedId) || passages[0];

  const handleSelectPassage = (id: string) => {
    setSelectedId(id);
    setStepMode('read');
    setActiveVocab(null);
    setCheckedWords([]);
    setQuizIndex(0);
    setCurrentInput('');
    setAnswerChecked(false);
    setCorrectCount(0);
    setWrongTopics([]);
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

  const renderHighlightedParagraph = (text: string, vocabList: VocabAnnotation[]) => {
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

  if (!currentPassage) return null;

  const currentQuiz = currentPassage.quizzes[quizIndex];
  const normalizedUser = currentInput.trim().replace(/\s+/g, '').toLowerCase();
  const normalizedRight = (currentQuiz?.correctAnswer || '')
    .trim()
    .replace(/\s+/g, '')
    .toLowerCase();
  const isCurrentRight = normalizedUser.length > 0 && normalizedUser === normalizedRight;

  const handleCheckSingleQuestion = () => {
    if (!currentQuiz || !currentInput.trim() || answerChecked) return;
    setAnswerChecked(true);
    if (isCurrentRight) {
      setCorrectCount((c) => c + 1);
    } else {
      setWrongTopics((prev) => [...prev, currentQuiz.question.slice(0, 20)]);
    }
  };

  const handleNextOrFinish = async () => {
    if (quizIndex + 1 < currentPassage.quizzes.length) {
      setQuizIndex((i) => i + 1);
      setCurrentInput('');
      setAnswerChecked(false);
    } else {
      setSaving(true);
      await onCompleteQuiz({
        passage: currentPassage,
        correctCount,
        totalCount: currentPassage.quizzes.length,
        wrongTopics,
      });
      setSaving(false);
      setStepMode('done');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* 1. 깔끔한 이야기 선택 바 + AI 지문 만들기 버튼 */}
      <div className="bg-white rounded-[28px] p-4 sm:p-5 border-2 border-[#e7e2d3] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-black text-slate-800">📚 읽을 이야기 고르기</span>
          <button
            onClick={() => setShowAIBox((v) => !v)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-extrabold cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI 새 이야기 만들기</span>
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {passages.map((p) => {
            const selected = p.id === currentPassage.id;
            const done = student.completedIds.includes(p.id);
            return (
              <button
                key={p.id}
                onClick={() => handleSelectPassage(p.id)}
                className={`shrink-0 text-left px-4 py-2.5 rounded-2xl border-2 transition-all max-w-[220px] cursor-pointer ${
                  selected
                    ? 'bg-emerald-50 border-emerald-500'
                    : 'bg-[#faf8f2] border-transparent hover:border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[11px] font-extrabold text-emerald-700">
                  <span>{p.category} · {p.difficulty.split('(')[0]}</span>
                  {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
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
              placeholder="궁금한 단어 입력 (예: 우주정거장, 공룡, 축구)"
              className="flex-1 text-xs px-3 py-2.5 rounded-xl bg-white border border-sky-200 font-semibold"
            />
            <button
              type="submit"
              disabled={generating}
              className="px-4 py-2.5 rounded-xl bg-sky-600 text-white text-xs font-extrabold cursor-pointer disabled:opacity-50"
            >
              {generating ? '만드는 중...' : '이야기 뚝딱!'}
            </button>
          </form>
        )}
      </div>

      {/* STEP 1: 글 읽기 모드 */}
      {stepMode === 'read' && (
        <article className="bg-white rounded-[32px] p-6 sm:p-8 border-2 border-[#e7e2d3] space-y-6 shadow-xs">
          {/* 제목 영역 */}
          <div className="space-y-2 border-b-2 border-slate-100 pb-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
              <span className="px-3 py-1 rounded-xl bg-emerald-100 text-emerald-800">
                {currentPassage.genre}
              </span>
              <span className="px-3 py-1 rounded-xl bg-amber-100 text-amber-900">
                {currentPassage.difficulty}
              </span>
              <span className="ml-auto text-emerald-700">+{currentPassage.xpReward} XP</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 leading-snug pt-1">
              {currentPassage.title}
            </h1>
            <p className="text-sm font-semibold text-slate-500">{currentPassage.subtitle}</p>
          </div>

          {/* 톡톡 단어 안내 & 열려 있는 단어 뜻풀이 말풍선 */}
          <div className="p-4 rounded-2xl bg-[#faf8f2] border-2 border-[#e7e2d3] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-emerald-600" />
                색칠된 단어를 터치하면 뜻과 한자가 나와요!
              </span>
              <span className="text-xs font-extrabold text-emerald-700">
                단어 확인 {checkedWords.length}/{currentPassage.vocabList.length}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {currentPassage.vocabList.map((v) => {
                const isSelected = activeVocab?.word === v.word;
                const isSeen = checkedWords.includes(v.word);
                return (
                  <button
                    key={v.word}
                    onClick={() => handleTapVocab(v)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : isSeen
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    {isSeen ? '✓ ' : '🔍 '}
                    {v.word}
                  </button>
                );
              })}
            </div>

            {activeVocab && (
              <div className="p-4 rounded-2xl bg-white border-2 border-emerald-300 space-y-1.5 shadow-xs">
                <div className="flex items-center gap-2">
                  <span className="text-lg font-black text-slate-900">{activeVocab.word}</span>
                  <span className="text-xs font-extrabold px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800">
                    {activeVocab.type}
                  </span>
                  {activeVocab.hanja && (
                    <span className="text-xs font-extrabold px-2 py-0.5 rounded-lg bg-amber-100 text-amber-900">
                      {activeVocab.hanja} ({activeVocab.hanjaMeaning})
                    </span>
                  )}
                </div>
                <p className="text-sm font-bold text-slate-800">{activeVocab.meaning}</p>
                <p className="text-xs text-slate-500">예문: {activeVocab.example}</p>
              </div>
            )}
          </div>

          {/* 본문 (초등학생이 읽기 편한 큼직한 글씨) */}
          <div className="space-y-5 reading-prose text-lg sm:text-[19px] text-slate-800 font-medium">
            {currentPassage.paragraphs.map((para, idx) => (
              <p key={idx}>{renderHighlightedParagraph(para, currentPassage.vocabList)}</p>
            ))}
          </div>

          {/* 다 읽었어요 -> 퀴즈 시작 큰 버튼 */}
          <div className="pt-3">
            <button
              onClick={() => {
                setStepMode('quiz');
                setQuizIndex(0);
                setCurrentInput('');
                setAnswerChecked(false);
              }}
              className="btn-3d w-full py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-lg shadow-[0_5px_0_#15803d] flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>다 읽었어요! 퀴즈 풀러 가기</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </article>
      )}

      {/* STEP 2: 한 문제씩 집중해서 푸는 듀오링고 스타일 퀴즈 화면 */}
      {stepMode === 'quiz' && currentQuiz && (
        <section className="bg-white rounded-[32px] p-6 sm:p-8 border-2 border-[#e7e2d3] space-y-6 shadow-xs">
          {/* 상단 진행 막대 */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setStepMode('read')}
              className="inline-flex items-center gap-1 text-xs font-extrabold text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> 글 다시 보기
            </button>
            <div className="flex-1 h-3.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                style={{
                  width: `${Math.round(((quizIndex + 1) / currentPassage.quizzes.length) * 100)}%`,
                }}
              />
            </div>
            <span className="text-xs font-black text-emerald-700">
              {quizIndex + 1} / {currentPassage.quizzes.length}
            </span>
          </div>

          {/* 질문 */}
          <div className="space-y-2">
            <span className="inline-block text-xs font-extrabold px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800">
              {currentQuiz.type === 'choice'
                ? '객관식 퀴즈'
                : currentQuiz.type === 'ox'
                ? 'OX 퀴즈'
                : '단어 맞히기'}
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
              Q{quizIndex + 1}. {currentQuiz.question}
            </h2>
          </div>

          {/* 보기 입력 영역 */}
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
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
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
            <div className="space-y-2">
              <input
                type="text"
                disabled={answerChecked}
                value={currentInput}
                onChange={(e) => setCurrentInput(e.target.value)}
                placeholder="여기에 정답 단어를 적어 보세요!"
                className="w-full text-lg font-extrabold px-5 py-4 rounded-2xl border-2 border-slate-300 bg-[#faf8f2] focus:bg-white focus:outline-none focus:border-emerald-500"
              />
              <p className="text-xs font-bold text-slate-400">
                💡 힌트: {Array.from(currentQuiz.correctAnswer.replace(/\s+/g, '')).length}글자 단어예요!
              </p>
            </div>
          )}

          {/* 즉각 정오답 피드백 배너 */}
          {answerChecked && (
            <div
              className={`p-4 rounded-2xl border-2 flex items-start gap-3 ${
                isCurrentRight
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-rose-50 border-rose-300 text-rose-900'
              }`}
            >
              {isCurrentRight ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <p className="font-black text-base">
                  {isCurrentRight
                    ? '딩동댕! 정확하게 이해했어요! 🎉'
                    : `아차! 정답은 "${currentQuiz.correctAnswer}"이에요!`}
                </p>
                <p className="text-sm font-medium leading-relaxed">{currentQuiz.explanation}</p>
              </div>
            </div>
          )}

          {/* 하단 확인 / 다음 버튼 */}
          {!answerChecked ? (
            <button
              onClick={handleCheckSingleQuestion}
              disabled={!currentInput.trim()}
              className="btn-3d w-full py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-black text-lg shadow-[0_5px_0_#15803d] disabled:shadow-none cursor-pointer"
            >
              정답 확인하기!
            </button>
          ) : (
            <button
              onClick={handleNextOrFinish}
              disabled={saving}
              className="btn-3d w-full py-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-900 font-black text-lg shadow-[0_5px_0_#d97706] cursor-pointer"
            >
              {saving
                ? '점수 기록 중...'
                : quizIndex + 1 < currentPassage.quizzes.length
                ? '다음 문제로 ▶'
                : `퀴즈 완료! +${currentPassage.xpReward} XP 받기 🎁`}
            </button>
          )}
        </section>
      )}

      {/* STEP 3: 완료 후 다음 루틴 안내 카드 */}
      {stepMode === 'done' && (
        <section className="bg-white rounded-[32px] p-8 border-2 border-emerald-300 text-center space-y-5">
          <div className="text-6xl">🥳</div>
          <h2 className="text-2xl font-black text-slate-900">
            오늘의 글 읽기와 퀴즈를 멋지게 끝냈어요!
          </h2>
          <p className="text-base font-bold text-emerald-700">
            총 {currentPassage.quizzes.length}문제 중 {correctCount}문제 정답! (+{currentPassage.xpReward} XP)
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <button
              onClick={onGoNextCorner}
              className="btn-3d px-6 py-4 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-black text-base shadow-[0_4px_0_#0284c7] cursor-pointer"
            >
              2단계: 1분 교과 상식 보러 가기 ▶
            </button>
            <button
              onClick={() => setStepMode('read')}
              className="px-6 py-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-sm cursor-pointer"
            >
              다른 글 더 읽어보기
            </button>
          </div>
        </section>
      )}

      <p className="text-center text-[11px] text-slate-400">
        쏙독의 모든 지문은 초등 교육과정과 교양 주제를 바탕으로 저작권 걱정 없이 자체 집필·각색한 학습 콘텐츠입니다.
      </p>
    </div>
  );
};
