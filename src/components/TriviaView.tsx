import React, { useState } from 'react';
import { CheckCircle2, Lightbulb, Sparkles } from 'lucide-react';
import type { StudentProfile, TriviaCard } from '../types/ssokdok';

interface TriviaViewProps {
  triviaList: TriviaCard[];
  student: StudentProfile;
  onCompleteTrivia: (card: TriviaCard) => Promise<void>;
}

export const TriviaView: React.FC<TriviaViewProps> = ({
  triviaList,
  student,
  onCompleteTrivia,
}) => {
  const [subjectFilter, setSubjectFilter] = useState<'전체' | '사회' | '과학' | '예술' | '융합'>('전체');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [checkedCards, setCheckedCards] = useState<Record<string, boolean>>({});

  const filtered =
    subjectFilter === '전체'
      ? triviaList
      : triviaList.filter((t) => t.subject === subjectFilter);

  const handleCheckAnswer = async (card: TriviaCard) => {
    if (checkedCards[card.id]) return;
    setCheckedCards((prev) => ({ ...prev, [card.id]: true }));
    await onCompleteTrivia(card);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-5 border border-[#e7e2d3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">교과 연계 융합 상식 코너</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            사회·과학·예술 교과서 속 원리를 재미있는 1분 상식으로 만나 보세요.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['전체', '과학', '사회', '예술', '융합'] as const).map((subj) => (
            <button
              key={subj}
              onClick={() => setSubjectFilter(subj)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                subjectFilter === subj
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {subj}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((card) => {
          const isCompleted = student.completedIds.includes(card.id) || checkedCards[card.id];
          const chosen = selectedAnswers[card.id] || '';
          const showResult = Boolean(checkedCards[card.id]);
          const isCorrect = chosen === card.checkAnswer;

          return (
            <div
              key={card.id}
              className="bg-white rounded-3xl p-6 border border-[#e7e2d3] flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-sky-100 text-sky-800">
                    {card.subject} 상식
                  </span>
                  {isCompleted ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                      <CheckCircle2 className="w-4 h-4" /> 학습 완료
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-slate-500">+{card.xpReward} XP</span>
                  )}
                </div>

                <h2 className="text-lg font-extrabold text-slate-900">{card.title}</h2>
                <p className="text-xs font-semibold text-sky-700">{card.summary}</p>
                <p className="text-sm text-slate-700 leading-relaxed">{card.detail}</p>

                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                  <Sparkles className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                  <span>
                    <strong>알고 있나요?</strong> {card.funFact}
                  </span>
                </div>
              </div>

              {/* 미니 확인 퀴즈 */}
              <div className="p-4 rounded-2xl bg-[#faf8f2] border border-[#e7e2d3] space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
                  <Lightbulb className="w-4 h-4 text-amber-500" />
                  <span>{card.checkQuestion}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {card.checkOptions.map((opt) => (
                    <button
                      key={opt}
                      disabled={showResult}
                      onClick={() =>
                        setSelectedAnswers((prev) => ({ ...prev, [card.id]: opt }))
                      }
                      className={`text-xs font-bold px-3 py-1.5 rounded-xl border cursor-pointer ${
                        chosen === opt
                          ? 'bg-sky-600 text-white border-sky-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-sky-300'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {!showResult ? (
                  <button
                    disabled={!chosen}
                    onClick={() => handleCheckAnswer(card)}
                    className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-xs font-extrabold cursor-pointer"
                  >
                    확인하고 +{card.xpReward} XP 받기
                  </button>
                ) : (
                  <p
                    className={`text-xs font-bold p-2.5 rounded-xl ${
                      isCorrect ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {isCorrect ? '정답입니다! ' : `정답은 "${card.checkAnswer}"예요. `}
                    {card.checkExplanation}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
