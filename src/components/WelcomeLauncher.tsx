import React, { useState } from 'react';
import { Flame, Compass, Play, Plus, Star } from 'lucide-react';
import type { DifficultyLevel, StudentProfile } from '../types/ssokdok';
import { getLevelInfo } from '../data/sampleData';

interface WelcomeLauncherProps {
  student: StudentProfile;
  students: StudentProfile[];
  onSelectStudent: (studentId: string) => void;
  onCreateStudent: (name: string, grade: DifficultyLevel, emoji: string) => Promise<void>;
  onGoogleLogin: () => Promise<void>;
  onStartReadingNow: () => void;
  onEnterHome: () => void;
}

const AVATAR_EMOJIS = ['🦊', '🦉', '🐼', '🐶', '🐰', '🐯'];

export const WelcomeLauncher: React.FC<WelcomeLauncherProps> = ({
  student,
  students,
  onSelectStudent,
  onCreateStudent,
  onGoogleLogin,
  onStartReadingNow,
  onEnterHome,
}) => {
  const [showNewForm, setShowNewForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newGrade, setNewGrade] = useState<DifficultyLevel>('5학년(표준)');
  const [newEmoji, setNewEmoji] = useState('🐶');
  const [creating, setCreating] = useState(false);

  const levelInfo = getLevelInfo(student.totalXp);
  const dailyPercent = Math.min(100, Math.round((student.todayXp / student.dailyGoalXp) * 100));

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    await onCreateStudent(newName.trim(), newGrade, newEmoji);
    setCreating(false);
    setShowNewForm(false);
    setNewName('');
  };

  return (
    <div className="min-h-screen bg-[#faf8f2] flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="max-w-md w-full bg-white rounded-[32px] p-6 sm:p-8 border-2 border-[#e7e2d3] shadow-lg space-y-6 text-center">
        {/* 상단 로고 & 인사 */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
            <span>📖 아침 5분 문해력 습관 · 쏙독</span>
          </div>
          <div className="text-6xl pt-2">{student.avatarEmoji}</div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            반가워요, {student.name}!
          </h1>
          <p className="text-sm font-bold text-emerald-700">
            {levelInfo.emoji} Lv.{levelInfo.level} {levelInfo.title} · {student.grade}
          </p>
        </div>

        {/* 핵심 동기부여: 연속 학습일(Streak) & 오늘의 XP 큰 카드 */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-4 rounded-3xl bg-orange-50 border-2 border-orange-200 flex flex-col items-center justify-center space-y-1">
            <div className="flex items-center gap-1 text-orange-600 font-extrabold text-xs">
              <Flame className="w-4 h-4 fill-orange-500 text-orange-500" />
              <span>연속 출석</span>
            </div>
            <p className="text-3xl font-black text-orange-600">{student.streakDays}일째</p>
            <span className="text-[11px] font-semibold text-orange-700/80">불꽃을 지켜요!</span>
          </div>

          <div className="p-4 rounded-3xl bg-emerald-50 border-2 border-emerald-200 flex flex-col items-center justify-center space-y-1">
            <div className="flex items-center gap-1 text-emerald-700 font-extrabold text-xs">
              <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
              <span>오늘의 목표</span>
            </div>
            <p className="text-2xl font-black text-emerald-700">
              {student.todayXp} <span className="text-sm font-bold">/ {student.dailyGoalXp} XP</span>
            </p>
            <div className="w-full h-2.5 bg-emerald-200 rounded-full overflow-hidden mt-1">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${dailyPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* 메인 액션 버튼 (듀오링고 스타일 큰 버튼) */}
        <div className="space-y-3 pt-1">
          <button
            onClick={onStartReadingNow}
            className="btn-3d w-full py-4 px-6 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-lg shadow-[0_5px_0_#15803d] flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-5 h-5 fill-white" />
            <span>오늘의 쏙독 바로 시작!</span>
          </button>

          <button
            onClick={onEnterHome}
            className="w-full py-3.5 px-6 rounded-2xl bg-[#f5f2e9] hover:bg-[#ebe6d8] text-slate-700 font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Compass className="w-4 h-4 text-slate-600" />
            <span>홈 화면에서 코너 골라 보기</span>
          </button>
        </div>

        {/* 학생 빠른 전환 & 내 이름 만들기 & 선택형 구글 로그인 */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <p className="text-xs font-bold text-slate-400">누가 학습하나요? (터치해서 바꾸기)</p>
          <div className="flex flex-wrap justify-center gap-2">
            {students.map((s) => {
              const active = s.id === student.id;
              return (
                <button
                  key={s.id}
                  onClick={() => onSelectStudent(s.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition-all cursor-pointer ${
                    active
                      ? 'bg-amber-100 border-amber-400 text-amber-900'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {s.avatarEmoji} {s.name}
                </button>
              );
            })}
            <button
              onClick={() => setShowNewForm((v) => !v)}
              className="px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 border-dashed border-slate-300 text-slate-500 hover:border-emerald-400 hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> 내 캐릭터 만들기
            </button>
          </div>

          {showNewForm && (
            <form
              onSubmit={handleCreate}
              className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-left"
            >
              <p className="text-xs font-extrabold text-slate-700">새 학생 캐릭터 만들기</p>
              <div className="flex gap-1.5 justify-center">
                {AVATAR_EMOJIS.map((em) => (
                  <button
                    type="button"
                    key={em}
                    onClick={() => setNewEmoji(em)}
                    className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center cursor-pointer ${
                      newEmoji === em ? 'bg-emerald-100 ring-2 ring-emerald-500' : 'bg-white'
                    }`}
                  >
                    {em}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="이름 입력 (예: 백지원)"
                  className="flex-1 text-xs px-3 py-2 rounded-xl border border-slate-200 bg-white font-bold"
                />
                <select
                  value={newGrade}
                  onChange={(e) => setNewGrade(e.target.value as DifficultyLevel)}
                  className="text-xs px-2 py-2 rounded-xl border border-slate-200 bg-white font-bold"
                >
                  <option value="4학년(기초)">4학년</option>
                  <option value="5학년(표준)">5학년</option>
                  <option value="6학년(심화)">6학년</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={!newName.trim() || creating}
                className="w-full py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold cursor-pointer disabled:bg-slate-300"
              >
                {creating ? '만드는 중...' : '이 캐릭터로 시작하기'}
              </button>
            </form>
          )}

          {/* 선택형 Google 계정 연동 버튼 */}
          <button
            type="button"
            onClick={onGoogleLogin}
            className="w-full py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-600 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span className="font-black text-sky-600">G</span>
            <span>구글 계정으로 내 기록 연동하기 (선택)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
