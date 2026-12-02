import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import type { StudentProfile, TriviaCard } from '../types/ssokdok';

interface TriviaViewProps {
  triviaList: TriviaCard[];
  student: StudentProfile;
  onCompleteTrivia: (
    card: TriviaCard,
    selectedAnswer: string,
    isCorrect: boolean
  ) => Promise<void>;
  onGoNextCorner: () => void;
}

export const TriviaView: React.FC<TriviaViewProps> = ({
  triviaList,
  student,
  onCompleteTrivia,
  onGoNextCorner,
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [checkedCards, setCheckedCards] = useState<Record<string, boolean>>({});
  const [retriedCards, setRetriedCards] = useState<Record<string, boolean>>({});
  const [retryNoticeCards, setRetryNoticeCards] = useState<Record<string, boolean>>({});
  const [xpClaimedCards, setXpClaimedCards] = useState<Record<string, boolean>>({});

  const card = triviaList[selectedIndex] || triviaList[0];
  if (!card) return null;

  const isCompleted = student.completedIds.includes(card.id) || Boolean(xpClaimedCards[card.id]);
  const chosen = selectedAnswers[card.id] || '';
  const showResult = Boolean(checkedCards[card.id]);
  const showRetryNotice = Boolean(retryNoticeCards[card.id]) && !showResult;
  const isCorrect = chosen === card.checkAnswer;

  const handleCheckAnswer = () => {
    if (!chosen || checkedCards[card.id]) return;

    // 1차 시도 오답 시: 바로 해설/경험치를 주지 않고 다시 풀어볼 기회 제공
    if (chosen !== card.checkAnswer && !retriedCards[card.id]) {
      setRetriedCards((prev) => ({ ...prev, [card.id]: true }));
      setRetryNoticeCards((prev) => ({ ...prev, [card.id]: true }));
      return;
    }

    setRetryNoticeCards((prev) => ({ ...prev, [card.id]: false }));
    setCheckedCards((prev) => ({ ...prev, [card.id]: true }));
  };

  const handleClaimXpAfterExplanation = async () => {
    if (isCompleted) return;
    setXpClaimedCards((prev) => ({ ...prev, [card.id]: true }));
    await onCompleteTrivia(card, chosen, chosen === card.checkAnswer);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="bg-white rounded-[28px] p-4 sm:p-5 border-2 border-[#e7e2d3] space-y-3">
        <div className="flex items-center justify-between">
          <h1 className="text-lg sm:text-xl font-black text-slate-900">💡 『북돋움』 연계 교과 상식</h1>
          <span className="text-xs font-extrabold text-sky-700 bg-sky-50 px-3 py-1 rounded-xl">
            카드당 +{card.xpReward} XP
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {triviaList.map((item, idx) => {
            const active = idx === selectedIndex;
            const done = student.completedIds.includes(item.id) || checkedCards[item.id];
            return (
              <button
                key={item.id}
                onClick={() => setSelectedIndex(idx)}
                className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-sky-50 border-sky-500'
                    : 'bg-[#faf8f2] border-transparent hover:border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xl">{item.emoji}</span>
                  {done && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                </div>
                <p className="text-xs font-black text-slate-800 mt-1">
                  {item.unitConcept || `${item.subject} 상식`}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <article className="bg-white rounded-[32px] p-6 sm:p-8 border-2 border-[#e7e2d3] space-y-6 shadow-xs">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="px-3 py-1 rounded-xl bg-sky-100 text-sky-800 text-xs font-extrabold">
              {card.emoji} {card.subject} · {card.unitConcept}
            </span>
            {card.sourceNote && (
              <span className="text-[11px] text-slate-400 font-semibold">{card.sourceNote}</span>
            )}
          </div>
          <h2 className="text-2xl font-black text-slate-900 leading-snug pt-1">{card.title}</h2>
          <p className="text-sm font-bold text-sky-700">{card.summary}</p>
        </div>

        <p className="text-lg text-slate-800 leading-relaxed reading-prose font-medium">
          {card.detail}
        </p>

        <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-200 flex items-start gap-2.5">
          <Sparkles className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <p className="text-sm font-bold text-amber-950">
            <span className="underline mr-1">깜짝 상식!</span> {card.funFact}
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-[#faf8f2] border-2 border-[#e7e2d3] space-y-4">
          <p className="font-black text-base text-slate-900">🎯 확인 퀴즈: {card.checkQuestion}</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {card.checkOptions.map((opt) => (
              <button
                key={opt}
                disabled={showResult}
                onClick={() => setSelectedAnswers((prev) => ({ ...prev, [card.id]: opt }))}
                className={`py-3.5 px-4 rounded-2xl border-2 font-extrabold text-sm cursor-pointer transition-all ${
                  chosen === opt
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-sky-300'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>

          {showRetryNotice && (
            <div className="p-3.5 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-950 text-xs sm:text-sm font-bold">
              앗, 아쉬워요! 위 상식 내용을 한 번 더 살펴보고 다른 보기를 골라 다시 확인해 볼까요? 💪
            </div>
          )}

          {!showResult ? (
            <button
              disabled={!chosen}
              onClick={handleCheckAnswer}
              className="btn-3d w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-black text-base shadow-[0_4px_0_#15803d] disabled:shadow-none cursor-pointer"
            >
              {showRetryNotice ? '다시 정답 확인하기!' : '정답 및 해설 확인하기!'}
            </button>
          ) : (
            <div className="space-y-3">
              <div
                className={`p-4 rounded-2xl text-sm sm:text-base font-bold ${
                  isCorrect ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'
                }`}
              >
                {isCorrect ? '딩동댕! 맞았어요! 🎉 ' : `아차! 정답은 "${card.checkAnswer}"예요! `}
                {card.checkExplanation}
              </div>

              {!isCompleted && (
                <button
                  onClick={handleClaimXpAfterExplanation}
                  className="btn-3d w-full py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-900 font-black text-base shadow-[0_4px_0_#d97706] cursor-pointer"
                >
                  해설 확인했어요! +{card.xpReward} XP 받기 🎁
                </button>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5">
                {selectedIndex + 1 < triviaList.length && (
                  <button
                    onClick={() => setSelectedIndex((i) => i + 1)}
                    className="flex-1 py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-sm cursor-pointer"
                  >
                    다음 상식 카드 보기 ▶
                  </button>
                )}
                <button
                  onClick={onGoNextCorner}
                  className="flex-1 py-3 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white font-extrabold text-sm flex items-center justify-center gap-1 cursor-pointer"
                >
                  <span>십자말풀이 미니게임 하러 가기</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </article>
    </div>
  );
};
