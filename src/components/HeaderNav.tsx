import React from 'react';
import {
  BookOpen,
  Compass,
  Flame,
  Grid3X3,
  Home,
  Lightbulb,
  MessageSquare,
  Settings,
  Sparkles,
} from 'lucide-react';
import type { MainTab, StudentProfile } from '../types/ssokdok';

interface HeaderNavProps {
  activeTab: MainTab;
  onChangeTab: (tab: MainTab) => void;
  student: StudentProfile;
  students: StudentProfile[];
  onSelectStudent: (studentId: string) => void;
  onOpenSettings: () => void;
  storageMode: 'firebase' | 'local';
}

const NAV_ITEMS: { id: MainTab; label: string; icon: React.ReactNode }[] = [
  { id: 'home', label: '오늘의 쏙독', icon: <Home className="w-4 h-4" /> },
  { id: 'reading', label: '지문·어휘', icon: <BookOpen className="w-4 h-4" /> },
  { id: 'trivia', label: '교과 상식', icon: <Lightbulb className="w-4 h-4" /> },
  { id: 'debate', label: '토론 거리', icon: <MessageSquare className="w-4 h-4" /> },
  { id: 'career', label: '진로 탐구', icon: <Compass className="w-4 h-4" /> },
  { id: 'crossword', label: '십자말풀이', icon: <Grid3X3 className="w-4 h-4" /> },
];

export const HeaderNav: React.FC<HeaderNavProps> = ({
  activeTab,
  onChangeTab,
  student,
  students,
  onSelectStudent,
  onOpenSettings,
  storageMode,
}) => {
  const level = Math.floor(student.totalXp / 100) + 1;
  const dailyPercent = Math.min(100, Math.round((student.todayXp / student.dailyGoalXp) * 100));

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#e7e2d3]">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          {/* 브랜드 로고 */}
          <button
            onClick={() => onChangeTab('home')}
            className="flex items-center gap-2.5 text-left group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-xl tracking-tight text-slate-900">쏙독</span>
                <span className="text-[11px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-700">
                  Lv.{level}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                아침 5분 문해력·배경지식 루틴
              </p>
            </div>
          </button>

          {/* 데스크톱 내비게이션 */}
          <nav className="hidden lg:flex items-center gap-1 bg-[#f5f2e9] p-1 rounded-2xl">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onChangeTab(item.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white text-emerald-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* 우측 게이미피케이션 배지 & 프로필 */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* 연속 학습일(Streak) */}
            <div
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-orange-50 border border-orange-200 text-orange-600 font-bold text-xs sm:text-sm"
              title="연속 학습일(Streak)"
            >
              <Flame className="w-4 h-4 fill-orange-500 text-orange-500" />
              <span>{student.streakDays}일</span>
            </div>

            {/* 오늘의 XP */}
            <div
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold"
              title={`오늘 목표 ${student.dailyGoalXp}XP 중 ${student.todayXp}XP 달성`}
            >
              <span>오늘 {student.todayXp}/{student.dailyGoalXp} XP</span>
              <div className="w-12 h-2 bg-emerald-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                  style={{ width: `${dailyPercent}%` }}
                />
              </div>
            </div>

            {/* 학생 프로필 선택기 */}
            <select
              aria-label="학생 프로필 선택"
              value={student.id}
              onChange={(e) => onSelectStudent(e.target.value)}
              className="text-xs sm:text-sm font-semibold bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-slate-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-400"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.avatarEmoji} {s.name}
                </option>
              ))}
            </select>

            {/* 설정 버튼 */}
            <button
              onClick={onOpenSettings}
              aria-label="환경 설정 및 API 연결 상태"
              className="relative p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer"
            >
              <Settings className="w-4 h-4" />
              <span
                className={`absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white ${
                  storageMode === 'firebase' ? 'bg-emerald-500' : 'bg-amber-400'
                }`}
                title={storageMode === 'firebase' ? 'Firebase 연결됨' : '로컬 저장 모드'}
              />
            </button>
          </div>
        </div>
      </header>

      {/* 모바일/태블릿 하단 탭 바 */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur border-t border-[#e7e2d3] px-1 py-1.5 flex justify-around">
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onChangeTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-[11px] font-bold cursor-pointer ${
                isActive ? 'text-emerald-600 bg-emerald-50' : 'text-slate-500'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
