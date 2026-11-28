import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Compass,
  Info,
  MessageCircleQuestion,
  Send,
  Sparkles,
} from 'lucide-react';
import type { CareerProfile, StudentProfile } from '../types/ssokdok';
import { BUKDODUM_CITATION_TEXT } from '../data/sampleData';
import { askCareerMentorQuestion } from '../services/openaiService';

interface CareerViewProps {
  careers: CareerProfile[];
  student: StudentProfile;
  onCompleteCareerRead: (career: CareerProfile) => Promise<void>;
  onAskCareerQuestion: (
    career: CareerProfile,
    question: string,
    answer: string
  ) => Promise<void>;
  onGoToReading: () => void;
}

export const CareerView: React.FC<CareerViewProps> = ({
  careers,
  student,
  onCompleteCareerRead,
  onAskCareerQuestion,
  onGoToReading,
}) => {
  const [selectedId, setSelectedId] = useState(careers[0]?.id ?? '');
  const [questionInput, setQuestionInput] = useState('');
  const [asking, setAsking] = useState(false);
  const [qaHistoryByCareer, setQaHistoryByCareer] = useState<
    Record<string, { question: string; answer: string }[]>
  >({});
  const [invalidQuestionGuide, setInvalidQuestionGuide] = useState<{
    message: string;
    hint?: string;
  } | null>(null);

  const currentCareer = careers.find((c) => c.id === selectedId) || careers[0];
  if (!currentCareer) return null;

  const isReadCompleted = student.completedIds.includes(currentCareer.id);
  const isQaCompleted = student.completedIds.includes(`${currentCareer.id}-qa`);
  const myQaList = qaHistoryByCareer[currentCareer.id] || [];

  const handleAskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionInput.trim()) return;
    setAsking(true);
    setInvalidQuestionGuide(null);

    const trimmedQ = questionInput.trim();
    const res = await askCareerMentorQuestion({
      careerTitle: currentCareer.title,
      field: currentCareer.field,
      description: currentCareer.description,
      mentorName: currentCareer.mentorName,
      question: trimmedQ,
    });

    if (!res.isValid) {
      setInvalidQuestionGuide({
        message: res.answer,
        hint: res.guidingHint,
      });
      setAsking(false);
      return;
    }

    setQaHistoryByCareer((prev) => ({
      ...prev,
      [currentCareer.id]: [
        ...(prev[currentCareer.id] || []),
        { question: trimmedQ, answer: res.answer },
      ],
    }));
    setQuestionInput('');
    setAsking(false);

    if (!isQaCompleted) {
      await onAskCareerQuestion(currentCareer, trimmedQ, res.answer);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="bg-white rounded-[28px] p-4 sm:p-5 border-2 border-[#e7e2d3] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-lg sm:text-xl font-black text-slate-900">
            🧭 『북돋움』 단원 연계 진로 · 직업 인터뷰
          </h1>
          <span className="text-xs font-extrabold text-rose-700 bg-rose-50 px-3 py-1 rounded-xl">
            글 읽기 +5 XP · 질문하기 +5 XP
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {careers.map((career) => {
            const active = career.id === currentCareer.id;
            const done = student.completedIds.includes(career.id);
            return (
              <button
                key={career.id}
                onClick={() => {
                  setSelectedId(career.id);
                  setInvalidQuestionGuide(null);
                }}
                className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-rose-50 border-rose-400'
                    : 'bg-[#faf8f2] border-transparent hover:border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl">{career.emoji}</span>
                  {done && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                </div>
                <p className="text-[11px] font-bold text-rose-700 mt-1">{career.unitConcept}</p>
                <p className="text-xs font-black text-slate-900 truncate">{career.title}</p>
              </button>
            );
          })}
        </div>
      </div>

      <article className="bg-white rounded-[32px] p-6 sm:p-8 border-2 border-[#e7e2d3] space-y-6">
        <div className="space-y-2 border-b-2 border-slate-100 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="px-3 py-1 rounded-xl bg-rose-100 text-rose-800 text-xs font-extrabold">
              {currentCareer.emoji} {currentCareer.field} ({currentCareer.unitConcept})
            </span>
            <span className="text-[11px] text-slate-400 font-semibold">
              {BUKDODUM_CITATION_TEXT} 연계
            </span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 pt-1">{currentCareer.title}</h2>
          <p className="text-sm font-extrabold text-rose-700">{currentCareer.tagline}</p>
          <p className="text-base text-slate-700 leading-relaxed font-medium pt-1">
            {currentCareer.description}
          </p>
        </div>

        {/* 기본 멘토 미니 인터뷰 */}
        <div className="space-y-3">
          <h3 className="text-base font-black text-slate-900">
            🎤 {currentCareer.mentorName}와의 미니 인터뷰!
          </h3>
          <div className="space-y-3">
            {currentCareer.interview.map((qa, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-[#faf8f2] border-2 border-[#e7e2d3] space-y-2"
              >
                <p className="text-xs sm:text-sm font-black text-rose-700">Q. {qa.question}</p>
                <p className="text-sm text-slate-800 leading-relaxed font-medium bg-white p-3 rounded-xl">
                  💬 "{qa.answer}"
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 하는 일 & 관련 교과 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-4 rounded-2xl bg-slate-50 space-y-2">
            <p className="text-xs font-black text-slate-700">📌 주로 어떤 일을 하나요?</p>
            <ul className="text-xs sm:text-sm text-slate-700 space-y-1 list-disc pl-4 font-medium">
              {currentCareer.dailyTasks.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 space-y-3">
            <div>
              <p className="text-xs font-black text-slate-700 mb-1.5">✨ 필요한 핵심 역량</p>
              <div className="flex flex-wrap gap-1.5">
                {currentCareer.keySkills.map((sk) => (
                  <span
                    key={sk}
                    className="text-xs font-extrabold px-2.5 py-1 rounded-xl bg-white border border-slate-200 text-slate-700"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-black text-slate-700 mb-1.5">🏫 연계 학교 교과</p>
              <div className="flex flex-wrap gap-1.5">
                {currentCareer.relatedSubjects.map((sub) => (
                  <span
                    key={sub}
                    className="text-xs font-extrabold px-2.5 py-1 rounded-xl bg-sky-100 text-sky-800"
                  >
                    {sub}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 1단계 보상: 인터뷰 글 읽기 완료 (+5 XP) */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => onCompleteCareerRead(currentCareer)}
            disabled={isReadCompleted}
            className={`btn-3d flex-1 py-3.5 rounded-2xl font-black text-sm sm:text-base cursor-pointer ${
              isReadCompleted
                ? 'bg-emerald-100 text-emerald-700 cursor-default'
                : 'bg-rose-500 hover:bg-rose-600 text-white shadow-[0_4px_0_#be123c]'
            }`}
          >
            {isReadCompleted ? '✓ 인터뷰 읽기 완료 (+5 XP)' : '인터뷰 다 읽었어요! (+5 XP 받기)'}
          </button>

          <button
            onClick={onGoToReading}
            className="px-5 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            <span>북돋움 단원 지문 보러 가기</span>
          </button>
        </div>

        {/* 2단계 보상: 학생이 직접 추가 인터뷰 질문하고 AI 답변 받기 (+5 XP) */}
        <section className="p-5 rounded-3xl bg-sky-50/70 border-2 border-sky-200 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-black text-slate-900 flex items-center gap-1.5">
              <MessageCircleQuestion className="w-5 h-5 text-sky-600" />
              <span>나도 꼬마 기자! 멘토에게 직접 질문하기</span>
            </h3>
            <span
              className={`text-xs font-black px-2.5 py-1 rounded-xl ${
                isQaCompleted
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-white text-sky-800 border border-sky-200'
              }`}
            >
              {isQaCompleted ? '✓ 추가 질문 완료 (+5 XP)' : '질문 & AI 답변 시 +5 XP!'}
            </span>
          </div>

          <form onSubmit={handleAskSubmit} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={questionInput}
              onChange={(e) => setQuestionInput(e.target.value)}
              placeholder={`예: ${currentCareer.title}이(가) 일하면서 가장 보람찼던 때는 언제인가요?`}
              className="flex-1 text-sm font-semibold px-4 py-3 rounded-xl border border-sky-200 bg-white focus:outline-none focus:border-sky-500"
            />
            <button
              type="submit"
              disabled={!questionInput.trim() || asking}
              className="px-5 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 text-white text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
              <span>{asking ? '답변 작성 중...' : '질문하기'}</span>
            </button>
          </form>

          {/* 무관한 질문 / 성의 없는 질문 차단 안내 */}
          {invalidQuestionGuide && (
            <div className="p-4 rounded-2xl bg-rose-50 border-2 border-rose-300 text-xs sm:text-sm text-rose-950 space-y-2">
              <p className="font-black text-rose-800 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>직업과 관련된 질문을 다시 적어 볼까요? (XP 미지급)</span>
              </p>
              <p className="font-bold">{invalidQuestionGuide.message}</p>
              {invalidQuestionGuide.hint && (
                <p className="text-xs font-extrabold bg-white p-3 rounded-xl border border-rose-200 text-slate-800">
                  💡 {invalidQuestionGuide.hint}
                </p>
              )}
            </div>
          )}

          {/* 내가 한 질문과 AI 멘토 답변 목록 */}
          {myQaList.length > 0 && (
            <div className="space-y-2.5">
              {myQaList.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-white border border-sky-200 space-y-2"
                >
                  <p className="text-xs sm:text-sm font-black text-sky-800">
                    🙋 내 질문: {item.question}
                  </p>
                  <p className="text-sm font-semibold text-slate-800 leading-relaxed flex items-start gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-1" />
                    <span>{item.answer}</span>
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* AI 생성 답변 주의사항 안내 (필수 표시) */}
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2 text-[11px] sm:text-xs font-bold text-amber-900">
            <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              안내: 이 추가 질문의 답변은 AI가 직업 정보를 바탕으로 만들어 준 가상 멘토 답변이므로, 실제 현장의 이야기와 다를 수 있어요!
            </span>
          </div>
        </section>
      </article>
    </div>
  );
};
