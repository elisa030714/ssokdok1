import React from 'react';
import { CheckSquare, Flame, Lock, LogIn, LogOut, Settings, Star } from 'lucide-react';
import type { MainTab, StudentProfile, UserRole } from '../types/ssokdok';
import { getLevelInfo } from '../data/sampleData';

interface HeaderNavProps {
  activeTab: MainTab;
  onChangeTab: (tab: MainTab) => void;
  student: StudentProfile;
  isUnlocked: boolean;
  isGoogleLoggedIn: boolean;
  userRole: UserRole | null;
  onGoogleLogin: () => Promise<void>;
  onGoogleLogout: () => Promise<void>;
  onOpenFinishSummary: () => void;
  onOpenSettings: () => void;
  storageMode: 'firebase' | 'local';
}

const STUDENT_NAV_ITEMS: {
  id: MainTab;
  label: string;
  emoji: string;
  requiresUnlock?: boolean;
}[] = [
  { id: 'home', label: '홈', emoji: '🏠' },
  { id: 'reading', label: '기본 루틴', emoji: '📖' },
  { id: 'crossword', label: '십자말풀이', emoji: '🧩', requiresUnlock: true },
  { id: 'debate', label: '토론 거리', emoji: '🗣️', requiresUnlock: true },
  { id: 'career', label: '진로 탐구', emoji: '🧭', requiresUnlock: true },
  { id: 'trivia', label: '교과 상식', emoji: '💡', requiresUnlock: true },
  { id: 'mypage', label: '마이페이지', emoji: '👤' },
];

export const HeaderNav: React.FC<HeaderNavProps> = ({
  activeTab,
  onChangeTab,
  student,
  isUnlocked,
  isGoogleLoggedIn,
  userRole,
  onGoogleLogin,
  onGoogleLogout,
  onOpenFinishSummary,
  onOpenSettings,
  storageMode,
}) => {
  const levelInfo = getLevelInfo(student.totalXp);

  const navItems =
    userRole === 'teacher'
      ? [...STUDENT_NAV_ITEMS, { id: 'teacher' as MainTab, label: '교사 대시보드', emoji: '👩‍🏫' }]
      : STUDENT_NAV_ITEMS;

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b-2 border-[#e7e2d3]">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
          <button
            onClick={() => onChangeTab('home')}
            className="flex items-center gap-2 text-left cursor-pointer group shrink-0"
          >
            <span className="w-9 h-9 rounded-2xl bg-emerald-500 flex items-center justify-center text-lg shadow-xs group-hover:scale-105 transition-transform">
              🌱
            </span>
            <span className="font-black text-xl tracking-tight text-slate-900">쏙독</span>
          </button>

          {/* 데스크톱 내비게이션 (확장 활동 잠금 아이콘 표시) */}
          <nav className="hidden lg:flex items-center gap-1 bg-[#f5f2e9] p-1.5 rounded-2xl">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              const isTeacherTab = item.id === 'teacher';
              const locked =
                Boolean(item.requiresUnlock) && !isUnlocked && userRole !== 'teacher';

              return (
                <button
                  key={item.id}
                  onClick={() => onChangeTab(item.id)}
                  className={`flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                    isActive
                      ? isTeacherTab
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'bg-white text-emerald-700 shadow-xs'
                      : isTeacherTab
                      ? 'text-slate-900 bg-amber-200/70 hover:bg-amber-200'
                      : locked
                      ? 'text-slate-400 hover:text-slate-600'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{item.emoji}</span>
                  <span>{item.label}</span>
                  {locked && <Lock className="w-3 h-3 text-amber-600 ml-0.5" />}
                </button>
              );
            })}
          </nav>

          {/* 오른쪽: Streak + XP + 학습 종료 버튼 + 로그인/설정 */}
          <div className="flex items-center gap-1.5">
            {userRole !== 'teacher' && (
              <>
                <div
                  className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-2xl bg-orange-50 border border-orange-200 text-orange-600 font-extrabold text-xs"
                  title="연속 학습일"
                >
                  <Flame className="w-3.5 h-3.5 fill-orange-500 text-orange-500" />
                  <span>{student.streakDays}일</span>
                </div>

                <div
                  className="hidden md:flex items-center gap-1 px-2.5 py-1.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 font-extrabold text-xs"
                  title={`Lv.${levelInfo.level} ${levelInfo.title}`}
                >
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                  <span>{student.totalXp} XP</span>
                </div>
              </>
            )}

            {/* 상단 '학습 종료' 버튼 */}
            <button
              onClick={onOpenFinishSummary}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs cursor-pointer"
              title="오늘의 학습 요약 확인 및 학습 종료"
            >
              <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />
              <span>학습 종료</span>
            </button>

            <button
              onClick={() => onChangeTab('mypage')}
              title="내 마이페이지로 이동"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-xs cursor-pointer"
            >
              {student.photoURL ? (
                <img
                  src={student.photoURL}
                  alt={student.name}
                  className="w-4 h-4 rounded-full object-cover"
                />
              ) : (
                <span>{student.avatarEmoji}</span>
              )}
              <span className="hidden sm:inline max-w-[68px] truncate">{student.name}</span>
            </button>

            {!isGoogleLoggedIn ? (
              <button
                onClick={onGoogleLogin}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-xs cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">로그인</span>
              </button>
            ) : (
              <button
                onClick={onGoogleLogout}
                title="로그아웃"
                className="p-1.5 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-700 text-slate-500 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              onClick={onOpenSettings}
              aria-label="설정"
              className="relative p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <Settings className="w-4 h-4" />
              <span
                className={`absolute top-1 right-1 w-2 h-2 rounded-full ${
                  storageMode === 'firebase' ? 'bg-emerald-500' : 'bg-amber-400'
                }`}
              />
            </button>
          </div>
        </div>
      </header>

      {/* 모바일 하단 내비게이션 */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur border-t-2 border-[#e7e2d3] px-1 py-1.5 flex justify-around overflow-x-auto">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          const locked =
            Boolean(item.requiresUnlock) && !isUnlocked && userRole !== 'teacher';

          return (
            <button
              key={item.id}
              onClick={() => onChangeTab(item.id)}
              className={`relative flex flex-col items-center gap-0.5 px-2 py-1 rounded-2xl text-[10px] font-extrabold shrink-0 cursor-pointer ${
                isActive
                  ? 'text-emerald-700 bg-emerald-50'
                  : locked
                  ? 'text-slate-400'
                  : 'text-slate-500'
              }`}
            >
              <span className="text-base leading-none">{item.emoji}</span>
              <span className="flex items-center gap-0.5">
                {item.label}
                {locked && <Lock className="w-2.5 h-2.5 text-amber-600" />}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
