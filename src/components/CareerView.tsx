import React, { useState } from 'react';
import { Briefcase, CheckCircle2, Compass, GraduationCap, Sparkles } from 'lucide-react';
import type { CareerProfile, StudentProfile } from '../types/ssokdok';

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
  const isCompleted = currentCareer ? student.completedIds.includes(currentCareer.id) : false;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-5 border border-[#e7e2d3]">
        <h1 className="text-xl font-extrabold text-slate-900">진로 및 직업 탐구</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          내가 좋아하는 교과목과 독서 주제가 어떤 멋진 직업으로 이어지는지 탐험해 보세요.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 직업 목록 */}
        <div className="lg:col-span-4 space-y-2.5">
          {careers.map((career) => {
            const active = currentCareer?.id === career.id;
            const done = student.completedIds.includes(career.id);
            return (
              <button
                key={career.id}
                onClick={() => setSelectedId(career.id)}
                className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                  active
                    ? 'bg-rose-50 border-rose-400 shadow-xs'
                    : 'bg-white border-[#e7e2d3] hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-rose-700">{career.field}</span>
                  {done && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                </div>
                <p className="font-extrabold text-base text-slate-900 mt-1">{career.title}</p>
                <p className="text-xs text-slate-500 mt-1 line-clamp-1">{career.tagline}</p>
              </button>
            );
          })}
        </div>

        {/* 직업 상세 카드 */}
        {currentCareer && (
          <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-8 border border-[#e7e2d3] space-y-6">
            <div className="space-y-2 border-b border-slate-100 pb-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-rose-100 text-rose-800">
                  {currentCareer.field}
                </span>
                <span className="text-xs font-bold text-slate-500">
                  탐구 완료 시 +{currentCareer.xpReward} XP
                </span>
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900">{currentCareer.title}</h2>
              <p className="text-sm font-semibold text-rose-700">{currentCareer.tagline}</p>
              <p className="text-sm text-slate-700 leading-relaxed pt-1">
                {currentCareer.description}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-[#faf8f2] border border-[#e7e2d3] space-y-2">
                <div className="flex items-center gap-1.5 font-extrabold text-sm text-slate-900">
                  <Briefcase className="w-4 h-4 text-rose-600" />
                  <span>주로 하는 일</span>
                </div>
                <ul className="text-xs sm:text-sm text-slate-700 space-y-1.5 list-disc pl-4">
                  {currentCareer.dailyTasks.map((task, idx) => (
                    <li key={idx}>{task}</li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-[#faf8f2] border border-[#e7e2d3] space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 font-extrabold text-sm text-slate-900">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>필요한 핵심 역량</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {currentCareer.keySkills.map((skill) => (
                      <span
                        key={skill}
                        className="text-xs font-bold px-2.5 py-1 rounded-xl bg-white border border-slate-200 text-slate-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 font-extrabold text-sm text-slate-900">
                    <GraduationCap className="w-4 h-4 text-sky-600" />
                    <span>연계 학교 교과</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {currentCareer.relatedSubjects.map((subj) => (
                      <span
                        key={subj}
                        className="text-xs font-bold px-2.5 py-1 rounded-xl bg-sky-50 text-sky-700"
                      >
                        {subj}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                onClick={onGoToReading}
                className="inline-flex items-center gap-1.5 text-xs font-bold px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
              >
                <Compass className="w-4 h-4" />
                <span>연계 주제({currentCareer.recommendedTopic}) 지문 읽으러 가기</span>
              </button>

              <button
                onClick={() => onCompleteCareer(currentCareer)}
                disabled={isCompleted}
                className={`btn-3d px-6 py-3 rounded-2xl font-extrabold text-sm cursor-pointer ${
                  isCompleted
                    ? 'bg-emerald-100 text-emerald-700 cursor-default'
                    : 'bg-rose-600 hover:bg-rose-700 text-white shadow-[0_4px_0_#be123c]'
                }`}
              >
                {isCompleted ? '✓ 탐구 기록 완료!' : `탐구 완료하고 +${currentCareer.xpReward} XP 받기`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
