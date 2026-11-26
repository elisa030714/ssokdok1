import React, { useState } from 'react';
import { CheckCircle2, Compass } from 'lucide-react';
import type { CareerProfile, StudentProfile } from '../types/ssokdok';
import { BUKDODUM_CITATION_TEXT } from '../data/sampleData';

interface CareerViewProps {
  careers: CareerProfile[];
  student: StudentProfile;
  onCompleteCareer: (career: CareerProfile) => Promise<void>;
  onGoToReading: () => void;
}

export const CareerView: React.FC<CareerViewProps> = ({
  careers,
  student,
  onCompleteCareer,
  onGoToReading,
}) => {
  const [selectedId, setSelectedId] = useState(careers[0]?.id ?? '');
  const currentCareer = careers.find((c) => c.id === selectedId) || careers[0];
  if (!currentCareer) return null;

  const isCompleted = student.completedIds.includes(currentCareer.id);

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="bg-white rounded-[28px] p-4 sm:p-5 border-2 border-[#e7e2d3] space-y-3">
        <h1 className="text-lg sm:text-xl font-black text-slate-900">
          🧭 『북돋움』 단원 연계 진로 · 직업 인터뷰
        </h1>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {careers.map((career) => {
            const active = career.id === currentCareer.id;
            const done = student.completedIds.includes(career.id);
            return (
              <button
                key={career.id}
                onClick={() => setSelectedId(career.id)}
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

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            onClick={() => onCompleteCareer(currentCareer)}
            disabled={isCompleted}
            className={`btn-3d flex-1 py-4 rounded-2xl font-black text-base cursor-pointer ${
              isCompleted
                ? 'bg-emerald-100 text-emerald-700 cursor-default'
                : 'bg-rose-500 hover:bg-rose-600 text-white shadow-[0_4px_0_#be123c]'
            }`}
          >
            {isCompleted
              ? '✓ 직업 인터뷰 탐구 완료!'
              : `인터뷰 다 읽었어요! (+${currentCareer.xpReward} XP)`}
          </button>

          <button
            onClick={onGoToReading}
            className="px-5 py-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            <span>북돋움 단원 지문 보러 가기</span>
          </button>
        </div>
      </article>
    </div>
  );
};
