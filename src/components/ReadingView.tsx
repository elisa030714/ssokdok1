import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import type {
  DifficultyLevel,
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
}

const DIFFICULTIES: ('전체' | DifficultyLevel)[] = [
  '전체',
  '4학년(기초)',
  '5학년(표준)',
  '6학년(심화)',
];

const CATEGORIES: TopicCategory[] = [
  '사회·시사',
  '과학·기술',
  '문학·인문',
  '예술·문화',
  '환경·경제',
];

export const ReadingView: React.FC<ReadingViewProps> = ({
  passages,
  student,
  onAddPassage,
  onCompleteQuiz,
}) => {
  const [difficultyFilter, setDifficultyFilter] = useState<'전체' | DifficultyLevel>('전체');
  const [selectedId, setSelectedId] = useState<string>(passages[0]?.id ?? '');
  const [activeVocab, setActiveVocab] = useState<VocabAnnotation | null>(null);

  // AI 지문 생성 상태
  const [aiCategory, setAiCategory] = useState<TopicCategory>(student.interests[0] || '과학·기술');
  const [aiKeyword, setAiKeyword] = useState('');
  const [generating, setGenerating] = useState(false);

  // 퀴즈 상태
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [savingResult, setSavingResult] = useState(false);

  const filteredPassages = useMemo(() => {
    if (difficultyFilter === '전체') return passages;
    return passages.filter((p) => p.difficulty === difficultyFilter);
  }, [passages, difficultyFilter]);

  const currentPassage =
    passages.find((p) => p.id === selectedId) || filteredPassages[0] || passages[0];

  const handleSelectPassage = (id: string) => {
    setSelectedId(id);
    setActiveVocab(null);
    setAnswers({});
    setSubmitted(false);
  };

  const handleGenerateAI = async () => {
    setGenerating(true);
    try {
      const generated = await generateCustomPassage(aiCategory, student.grade, aiKeyword);
      onAddPassage(generated);
      handleSelectPassage(generated.id);
      setAiKeyword('');
    } finally {
      setGenerating(false);
    }
  };

  // 문단 텍스트 내에서 어휘/한자어/비유 단어를 찾아 클릭 가능한 하이라이트로 렌더링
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

      const badgeColor =
        matched.type === '한자어'
          ? 'bg-amber-100 text-amber-900 border-amber-300'
          : matched.type === '비유'
          ? 'bg-violet-100 text-violet-900 border-violet-300'
          : 'bg-emerald-100 text-emerald-900 border-emerald-300';

      return (
        <button
          key={idx}
          type="button"
          onClick={() => setActiveVocab(matched)}
          className={`inline-block mx-0.5 px-1.5 py-0.5 rounded-lg border-b-2 font-bold transition-transform hover:scale-105 cursor-pointer ${badgeColor}`}
          title={`${matched.type} 뜻풀이 보기`}
        >
          {part}
        </button>
      );
    });
  };

  const handleSubmitQuiz = async () => {
    if (!currentPassage || submitted) return;
    setSavingResult(true);
    let correctCount = 0;
    const wrongTopics: string[] = [];

    currentPassage.quizzes.forEach((q) => {
      const userAns = (answers[q.id] || '').trim().replace(/\s+/g, '');
      const rightAns = q.correctAnswer.trim().replace(/\s+/g, '');
      if (userAns.toLowerCase() === rightAns.toLowerCase()) {
        correctCount += 1;
      } else {
        wrongTopics.push(q.question.slice(0, 20));
      }
    });

    setSubmitted(true);
    await onCompleteQuiz({
      passage: currentPassage,
      correctCount,
      totalCount: currentPassage.quizzes.length,
      wrongTopics,
    });
    setSavingResult(false);
  };

  const isAllAnswered =
    currentPassage &&
    currentPassage.quizzes.every((q) => (answers[q.id] || '').trim().length > 0);

  return (
    <div className="space-y-6">
      {/* 상단 필터 및 AI 지문 생성 바 */}
      <div className="bg-white rounded-3xl p-5 border border-[#e7e2d3] space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">
              수준별 지문 읽기 · 어휘/한자어/맥락 퀴즈
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              글 속 색칠된 단어(어휘·한자어·비유)를 누르면 바로 뜻풀이가 열려요.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {DIFFICULTIES.map((d) => (
              <button
                key={d}
                onClick={() => setDifficultyFilter(d)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  difficultyFilter === d
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* 지문 목록 가로 스크롤 */}
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {filteredPassages.map((p) => {
            const isSelected = currentPassage?.id === p.id;
            const isDone = student.completedIds.includes(p.id);
            return (
              <button
                key={p.id}
                onClick={() => handleSelectPassage(p.id)}
                className={`shrink-0 text-left px-4 py-3 rounded-2xl border transition-all max-w-[240px] cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-50 border-emerald-500 shadow-xs'
                    : 'bg-[#faf8f2] border-[#e7e2d3] hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                  <span className="text-emerald-700">{p.genre} · {p.difficulty}</span>
                  {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                </div>
                <p className="font-extrabold text-sm text-slate-900 truncate mt-1">{p.title}</p>
              </button>
            );
          })}
        </div>

        {/* AI 맞춤형 지문 생성기 */}
        <div className="p-3.5 rounded-2xl bg-sky-50/80 border border-sky-200 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-sky-800 shrink-0">
            <Sparkles className="w-4 h-4 text-sky-600" />
            <span>AI 맞춤 지문 만들기</span>
          </div>
          <select
            value={aiCategory}
            onChange={(e) => setAiCategory(e.target.value as TopicCategory)}
            className="text-xs font-bold px-2.5 py-2 rounded-xl border border-sky-200 bg-white text-slate-700"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input
            type="text"
            value={aiKeyword}
            onChange={(e) => setAiKeyword(e.target.value)}
            placeholder="관심 키워드 (예: 공룡, AI 로봇, 우주)"
            className="flex-1 text-xs px-3 py-2 rounded-xl border border-sky-200 bg-white focus:outline-none focus:ring-2 focus:ring-sky-400"
          />
          <button
            onClick={handleGenerateAI}
            disabled={generating}
            className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50 shrink-0"
          >
            {generating ? '지문 생성 중...' : `${student.grade} 맞춤 생성`}
          </button>
        </div>
      </div>

      {/* 본문 + 어휘 사이드 카드 */}
      {currentPassage && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* 왼쪽: 지문 본문 */}
          <article className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-8 border border-[#e7e2d3] space-y-5">
            <div className="space-y-2 border-b border-slate-100 pb-4">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800">
                  {currentPassage.category}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
                  {currentPassage.genre}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700">
                  {currentPassage.difficulty}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-500 ml-auto">
                  <Clock className="w-3.5 h-3.5" /> 약 {currentPassage.estimatedMinutes}분 · +{currentPassage.xpReward} XP
                </span>
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900 leading-snug">
                {currentPassage.title}
              </h2>
              <p className="text-sm text-slate-500">{currentPassage.subtitle}</p>
            </div>

            <div className="space-y-4 reading-prose text-base sm:text-[17px] text-slate-800">
              {currentPassage.paragraphs.map((para, idx) => (
                <p key={idx}>{renderHighlightedParagraph(para, currentPassage.vocabList)}</p>
              ))}
            </div>
          </article>

          {/* 오른쪽: 어휘·한자어·비유 풀이 카드 */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-3xl p-5 border border-[#e7e2d3] space-y-3 sticky top-20">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-emerald-600" />
                <h3 className="font-extrabold text-base text-slate-900">어휘 · 한자어 · 비유 사전</h3>
              </div>

              {activeVocab ? (
                <div className="p-4 rounded-2xl bg-[#faf8f2] border border-[#e7e2d3] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-extrabold text-slate-900">{activeVocab.word}</span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-700">
                      {activeVocab.type}
                    </span>
                  </div>
                  {activeVocab.hanja && (
                    <p className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg">
                      한자: {activeVocab.hanja} ({activeVocab.hanjaMeaning})
                    </p>
                  )}
                  <p className="text-sm text-slate-800 leading-relaxed">{activeVocab.meaning}</p>
                  <p className="text-xs text-slate-500 bg-white p-2.5 rounded-xl border border-slate-100">
                    <span className="font-bold text-slate-700">예문: </span>
                    {activeVocab.example}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-slate-500 bg-[#faf8f2] p-4 rounded-2xl">
                  본문에서 색칠된 단어나 아래 목록을 누르면 어휘 뜻과 한자어 어원을 볼 수 있어요.
                </p>
              )}

              <div className="space-y-1.5 pt-1">
                <p className="text-xs font-bold text-slate-500">이 글의 핵심 어휘 ({currentPassage.vocabList.length})</p>
                <div className="flex flex-wrap gap-1.5">
                  {currentPassage.vocabList.map((v) => (
                    <button
                      key={v.word}
                      onClick={() => setActiveVocab(v)}
                      className={`text-xs font-bold px-2.5 py-1.5 rounded-xl border cursor-pointer ${
                        activeVocab?.word === v.word
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {v.word}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* 맥락 정리 퀴즈 섹션 */}
      {currentPassage && (
        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e7e2d3] space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-extrabold text-slate-900">
              쏙독 맥락 확인 퀴즈 ({currentPassage.quizzes.length}문제)
            </h3>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-xl">
              완료 시 +{currentPassage.xpReward} XP
            </span>
          </div>

          <div className="space-y-5">
            {currentPassage.quizzes.map((q, idx) => {
              const userVal = answers[q.id] || '';
              const isCorrect =
                submitted &&
                userVal.trim().replace(/\s+/g, '').toLowerCase() ===
                  q.correctAnswer.trim().replace(/\s+/g, '').toLowerCase();

              return (
                <div
                  key={q.id}
                  className="p-4 sm:p-5 rounded-2xl bg-[#faf8f2] border border-[#e7e2d3] space-y-3"
                >
                  <div className="flex items-start gap-2">
                    <span className="shrink-0 w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-extrabold flex items-center justify-center mt-0.5">
                      {idx + 1}
                    </span>
                    <p className="font-bold text-slate-900 text-sm sm:text-base">{q.question}</p>
                  </div>

                  {q.type === 'choice' && q.options && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-8">
                      {q.options.map((opt) => {
                        const selected = userVal === opt;
                        return (
                          <button
                            key={opt}
                            disabled={submitted}
                            onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                            className={`text-left text-xs sm:text-sm font-semibold px-3.5 py-2.5 rounded-xl border transition-all cursor-pointer ${
                              selected
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {q.type === 'ox' && (
                    <div className="flex gap-3 pl-8">
                      {['O', 'X'].map((ox) => (
                        <button
                          key={ox}
                          disabled={submitted}
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: ox }))}
                          className={`px-6 py-2.5 rounded-xl font-extrabold text-sm border cursor-pointer ${
                            userVal === ox
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300'
                          }`}
                        >
                          {ox}
                        </button>
                      ))}
                    </div>
                  )}

                  {q.type === 'short' && (
                    <div className="pl-8">
                      <input
                        type="text"
                        disabled={submitted}
                        value={userVal}
                        onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                        placeholder="정답을 직접 입력해 보세요"
                        className="w-full sm:w-80 text-sm px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
                      />
                    </div>
                  )}

                  {submitted && (
                    <div
                      className={`ml-8 p-3 rounded-xl text-xs sm:text-sm flex items-start gap-2 ${
                        isCorrect
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-rose-50 text-rose-800 border border-rose-200'
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                      ) : (
                        <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                      )}
                      <div>
                        <p className="font-extrabold">
                          {isCorrect ? '정답이에요!' : `아쉬워요! 정답: ${q.correctAnswer}`}
                        </p>
                        <p className="mt-0.5 leading-relaxed">{q.explanation}</p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            {!submitted ? (
              <button
                onClick={handleSubmitQuiz}
                disabled={!isAllAnswered || savingResult}
                className="btn-3d px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-extrabold text-sm shadow-[0_4px_0_#15803d] disabled:shadow-none cursor-pointer"
              >
                {savingResult ? '저장 중...' : '정답 확인하고 XP 받기'}
              </button>
            ) : (
              <div className="flex items-center gap-2 text-sm font-extrabold text-emerald-700 bg-emerald-50 px-4 py-2.5 rounded-2xl">
                <Volume2 className="w-4 h-4" />
                <span>학습 기록이 저장되었어요! 다른 지문도 도전해 보세요.</span>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
