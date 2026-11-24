import React from 'react';
import { Flame, Settings, Star } from 'lucide-react';
import type { MainTab, StudentProfile } from '../types/ssokdok';
import { getLevelInfo } from '../data/sampleData';

interface HeaderNavProps {
  activeTab: MainTab;
  onChangeTab: (tab: MainTab) => void;
  student: StudentProfile;
  onOpenWelcome: () => void;
  onOpenSettings: () => void;
  storageMode: 'firebase' | 'local';
}

const NAV_ITEMS: { id: MainTab; label: string; emoji: string }[] = [
  { id: 'home', label: '홈', emoji: '🏠' },
  { id: 'reading', label: '글 읽기', emoji: '📖' },
  { id: 'trivia', label: '1분 상식', emoji: '💡' },
  { id: 'crossword', label: '십자말풀이', emoji: '🧩' },
  { id: 'debate', label: '찬반 투표', emoji: '🗣️' },
  { id: 'career', label: '직업 인터뷰', emoji: '🧭' },
];

export const HeaderNav: React.FC<HeaderNavProps> = ({
  activeTab,
  onChangeTab,
  student,
  onOpenWelcome,
  onOpenSettings,
  storageMode,
}) => {
  const levelInfo = getLevelInfo(student.totalXp);

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b-2 border-[#e7e2d3]">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
          {/* 왼쪽: 쏙독 브랜드 로고 */}
          <button
            onClick={() => onChangeTab('home')}
            className="flex items-center gap-2 text-left cursor-pointer group"
          >
            <span className="w-10 h-10 rounded-2xl bg-emerald-500 flex items-center justify-center text-xl shadow-xs group-hover:scale-105 transition-transform">
              🌱
            </span>
            <div>
              <span className="font-black text-xl tracking-tight text-slate-900">쏙독</span>
              <span className="hidden sm:inline-block ml-2 text-xs font-bold text-slate-400">
                아침 5분 교양·문해력
              </span>
            </div>
          </button>

          {/* 가운데: 큰 이모지 탭 내비게이션 (데스크톱) */}
          <nav className="hidden lg:flex items-center gap-1 bg-[#f5f2e9] p-1.5 rounded-2xl">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onChangeTab(item.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-extrabold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white text-emerald-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{item.emoji}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* 오른쪽: 한눈에 보이는 연속일 + XP + 캐릭터 버튼 */}
          <div className="flex items-center gap-2">
            <div
              className="flex items-center gap-1 px-3 py-1.5 rounded-2xl bg-orange-50 border-2 border-orange-200 text-orange-600 font-extrabold text-xs sm:text-sm"
              title="연속 학습일(Streak)"
            >
              <Flame className="w-4 h-4 fill-orange-500 text-orange-500" />
              <span>{student.streakDays}일</span>
            </div>

            <div
              className="flex items-center gap-1 px-3 py-1.5 rounded-2xl bg-amber-50 border-2 border-amber-200 text-amber-800 font-extrabold text-xs sm:text-sm"
              title={`Lv.${levelInfo.level} ${levelInfo.title}`}
            >
              <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
              <span>{student.totalXp} XP</span>
            </div>

            {/* 캐릭터 전환/출석 카드 열기 */}
            <button
              onClick={onOpenWelcome}
              title="학생 전환 및 출석 카드 보기"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-xs sm:text-sm cursor-pointer"
            >
              <span className="text-base">{student.avatarEmoji}</span>
              <span className="hidden sm:inline">{student.name}</span>
            </button>

            {/* 교사/보호자용 API·DB 설정 아이콘 */}
            <button
              onClick={onOpenSettings}
              aria-label="설정"
              title="교사/관리자 설정 (OpenAI 및 Firebase)"
              className="relative p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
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

      {/* 모바일/태블릿 큰 아이콘 하단 탭 바 */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur border-t-2 border-[#e7e2d3] px-1 py-1.5 flex justify-around">
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onChangeTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-2xl text-[11px] font-extrabold cursor-pointer ${
                isActive ? 'text-emerald-700 bg-emerald-50' : 'text-slate-500'
              }`}
            >
              <span className="text-lg leading-none">{item.emoji}</span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
