import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Compass,
  Flame,
  GraduationCap,
  Lock,
  LogOut,
  Play,
  Plus,
  Star,
  Unlock,
} from 'lucide-react';
import type {
  DailyRoutineProgress,
  DifficultyLevel,
  ReadingPassage,
  StudentProfile,
  UserRole,
} from '../types/ssokdok';
import { BUKDODUM_CITATION_TEXT, getLevelInfo } from '../data/sampleData';

interface WelcomeLauncherProps {
  student: StudentProfile;
  students: StudentProfile[];
  currentPassage: ReadingPassage;
  routineProgress: DailyRoutineProgress;
  isFirebaseReady: boolean;
  missingEnvKeys: string[];
  isGoogleLoggedIn: boolean;
  userRole: UserRole | null;
  teacherGuardNotice: string | null;
  onSelectStudent: (studentId: string) => void;
  onCreateStudent: (name: string, grade: DifficultyLevel, emoji: string) => Promise<void>;
  onGoogleLogin: () => Promise<void>;
  onGoogleLogout: () => Promise<void>;
  onRequestTeacherMode: () => void;
  onStartRoutine: () => void;
  onEnterHome: () => void;
}

const AVATAR_EMOJIS = ['🦊', '🦉', '🐼', '🐶', '🐰', '🐯'];

export const WelcomeLauncher: React.FC<WelcomeLauncherProps> = ({
  student,
  students,
  currentPassage,
  routineProgress,
  isFirebaseReady,
  missingEnvKeys,
  isGoogleLoggedIn,
  userRole,
  teacherGuardNotice,
  onSelectStudent,
  onCreateStudent,
  onGoogleLogin,
  onGoogleLogout,
  onRequestTeacherMode,
  onStartRoutine,
  onEnterHome,
}) => {
  const [showNewForm, setShowNewForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newGrade, setNewGrade] = useState<DifficultyLevel>('5학년(표준)');
  const [newEmoji, setNewEmoji] = useState('🐶');
  const [creating, setCreating] = useState(false);

  const levelInfo = getLevelInfo(student.totalXp);
  const dailyPercent = Math.min(
    100,
    Math.round((student.todayXp / Math.max(1, student.dailyGoalXp)) * 100)
  );

  const doneCount = [
    routineProgress.step1ReadDone,
    routineProgress.step2VocabDone,
    routineProgress.step3QuizDone,
  ].filter(Boolean).length;
  const isAllUnlocked = doneCount === 3;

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
    <div className="min-h-screen bg-[#faf8f2] flex flex-col items-center justify-center p-4 sm:p-6 space-y-4">
      {!isFirebaseReady && (
        <div className="max-w-lg w-full p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 text-left space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-black text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Firebase 환경변수 설정 안내 (현재 로컬 체험 모드)</span>
          </div>
          <p className="text-[11px] text-amber-800 leading-relaxed">
            <code>.env</code>에 <strong>{missingEnvKeys.join(', ')}</strong> 항목을 입력하면 Google 로그인 및 Firestore 클라우드 저장이 활성화됩니다.
          </p>
        </div>
      )}

      <div className="max-w-lg w-full bg-white rounded-[32px] p-6 sm:p-8 border-2 border-[#e7e2d3] shadow-lg space-y-5 text-center">
        {/* 상단 출처 배지 & 인사 */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold">
            <span>📘 {BUKDODUM_CITATION_TEXT} 기반</span>
          </div>

          <div className="pt-1 flex justify-center">
            {student.photoURL ? (
              <img
                src={student.photoURL}
                alt={student.name}
                className="w-16 h-16 rounded-full object-cover border-4 border-emerald-200 shadow-xs"
              />
            ) : (
              <div className="text-5xl">{student.avatarEmoji}</div>
            )}
          </div>

          <h1 className="text-2xl font-extrabold text-slate-900">
            반가워요, {student.name}!
          </h1>

          {isGoogleLoggedIn ? (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-sky-50 border border-sky-200 text-xs font-extrabold text-sky-800">
              <span>{student.email}</span>
              <span>·</span>
              <span className={userRole === 'teacher' ? 'text-rose-700' : 'text-emerald-700'}>
                {userRole === 'teacher' ? '👩‍🏫 교사' : '🎒 학생'}
              </span>
            </div>
          ) : (
            <p className="text-xs font-bold text-emerald-700">
              {levelInfo.emoji} Lv.{levelInfo.level} {levelInfo.title} · 누적 {student.totalXp} XP
            </p>
          )}
        </div>

        {/* Google 계정 로그인 / 로그아웃 */}
        <div>
          {!isGoogleLoggedIn ? (
            <button
              type="button"
              onClick={onGoogleLogin}
              className="btn-3d w-full py-3 px-5 rounded-2xl border-2 border-sky-300 bg-sky-50 hover:bg-sky-100 text-xs sm:text-sm font-black text-sky-900 flex items-center justify-center gap-2 shadow-[0_3px_0_#7dd3fc] cursor-pointer"
            >
              <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center font-black text-sky-600">
                G
              </span>
              <span>Google 계정으로 로그인 (학생·교사 자동 구분)</span>
            </button>
          ) : (
            <div className="flex gap-2">
              {userRole === 'teacher' && (
                <button
                  type="button"
                  onClick={onRequestTeacherMode}
                  className="btn-3d flex-1 py-2.5 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-amber-300 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>교사 대시보드 바로가기</span>
                </button>
              )}
              <button
                type="button"
                onClick={onGoogleLogout}
                className="py-2.5 px-4 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-rose-50 hover:text-rose-700 text-xs font-extrabold text-slate-600 flex items-center justify-center gap-1 cursor-pointer ml-auto"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>로그아웃</span>
              </button>
            </div>
          )}
        </div>

        {/* 연속 학습일(Streak) · 누적 XP · 오늘의 목표 달성률 */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="p-3 rounded-2xl bg-orange-50 border-2 border-orange-200 flex flex-col items-center">
            <span className="text-[11px] font-extrabold text-orange-700 flex items-center gap-0.5">
              <Flame className="w-3.5 h-3.5 fill-orange-500 text-orange-500" /> 연속일
            </span>
            <p className="text-xl font-black text-orange-600 mt-0.5">{student.streakDays}일</p>
          </div>

          <div className="p-3 rounded-2xl bg-amber-50 border-2 border-amber-200 flex flex-col items-center">
            <span className="text-[11px] font-extrabold text-amber-800 flex items-center gap-0.5">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" /> 누적 XP
            </span>
            <p className="text-xl font-black text-amber-800 mt-0.5">{student.totalXp}</p>
          </div>

          <div className="p-3 rounded-2xl bg-emerald-50 border-2 border-emerald-200 flex flex-col items-center">
            <span className="text-[11px] font-extrabold text-emerald-700">오늘 목표</span>
            <p className="text-xl font-black text-emerald-700 mt-0.5">{dailyPercent}%</p>
          </div>
        </div>

        {/* 단원 진행 상태 + '5분 기본 루틴 ➔ 자투리 확장 활동' 순차 해제 흐름 안내 */}
        <div className="p-4 rounded-2xl bg-[#faf8f2] border-2 border-[#e7e2d3] text-left space-y-2.5">
          <div className="flex items-center justify-between text-xs font-black">
            <span className="text-slate-800 truncate">
              📌 현재 단원: {currentPassage.unitNumber}단원 '{currentPassage.unitConcept}' ({currentPassage.stageNumber}단계)
            </span>
            <span className="text-emerald-700 shrink-0 ml-2">{doneCount}/3단계 완료</span>
          </div>

          <div className="grid grid-cols-3 gap-1.5 text-[11px] font-extrabold text-center">
            <div
              className={`py-1.5 px-1 rounded-xl border ${
                routineProgress.step1ReadDone
                  ? 'bg-emerald-100 border-emerald-300 text-emerald-900'
                  : 'bg-white border-slate-200 text-slate-600'
              }`}
            >
              1. 글 읽기 {routineProgress.step1ReadDone ? '✓' : ''}
            </div>
            <div
              className={`py-1.5 px-1 rounded-xl border ${
                routineProgress.step2VocabDone
                  ? 'bg-emerald-100 border-emerald-300 text-emerald-900'
                  : 'bg-white border-slate-200 text-slate-600'
              }`}
            >
              2. 어휘·한자 {routineProgress.step2VocabDone ? '✓' : ''}
            </div>
            <div
              className={`py-1.5 px-1 rounded-xl border ${
                routineProgress.step3QuizDone
                  ? 'bg-emerald-100 border-emerald-300 text-emerald-900'
                  : 'bg-white border-slate-200 text-slate-600'
              }`}
            >
              3. 맥락 퀴즈 {routineProgress.step3QuizDone ? '✓' : ''}
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 text-[11px] font-bold">
            <span className="text-slate-500">
              자투리 확장 활동 (십자말풀이·토론·진로·상식)
            </span>
            {isAllUnlocked ? (
              <span className="inline-flex items-center gap-1 text-emerald-600 font-black">
                <Unlock className="w-3.5 h-3.5" /> 잠금 해제됨!
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-amber-700 font-black">
                <Lock className="w-3.5 h-3.5" /> 1~3단계 후 열림
              </span>
            )}
          </div>
        </div>

        {/* 메인 진입 버튼 */}
        <div className="space-y-2.5">
          <button
            onClick={onStartRoutine}
            className="btn-3d w-full py-4 px-6 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-base sm:text-lg shadow-[0_5px_0_#15803d] flex items-center justify-center gap-2 cursor-pointer"
          >
            {isAllUnlocked ? (
              <>
                <CheckCircle2 className="w-5 h-5" />
                <span>기본 루틴 완주! 복습·새 단원 시작</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-white" />
                <span>5분 기본 루틴 {doneCount + 1}단계 시작하기</span>
              </>
            )}
          </button>

          <button
            onClick={onEnterHome}
            className="w-full py-3 px-6 rounded-2xl bg-[#f5f2e9] hover:bg-[#ebe6d8] text-slate-700 font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Compass className="w-4 h-4 text-slate-600" />
            <span>홈 대시보드 보기</span>
          </button>
        </div>

        {/* 샘플 프로필 선택 및 교사 모드 진입 */}
        <div className="pt-3 border-t border-slate-100 space-y-2.5">
          {!isGoogleLoggedIn && (
            <div className="flex flex-wrap justify-center gap-1.5">
              {students.map((s) => {
                const active = s.id === student.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => onSelectStudent(s.id)}
                    className={`px-2.5 py-1 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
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
                className="px-2.5 py-1 rounded-xl text-xs font-extrabold border border-dashed border-slate-300 text-slate-500 hover:text-emerald-700 flex items-center gap-0.5 cursor-pointer"
              >
                <Plus className="w-3 h-3" /> 추가
              </button>
            </div>
          )}

          {showNewForm && !isGoogleLoggedIn && (
            <form
              onSubmit={handleCreate}
              className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 text-left"
            >
              <div className="flex gap-1.5 justify-center">
                {AVATAR_EMOJIS.map((em) => (
                  <button
                    type="button"
                    key={em}
                    onClick={() => setNewEmoji(em)}
                    className={`w-8 h-8 rounded-xl text-base flex items-center justify-center cursor-pointer ${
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
                  placeholder="학생 이름"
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
                생성하기
              </button>
            </form>
          )}

          <button
            type="button"
            onClick={onRequestTeacherMode}
            className="w-full py-2 px-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-600 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <GraduationCap className="w-4 h-4 text-slate-500" />
            <span>교사 모드로 들어가기 (학생 현황)</span>
          </button>

          {teacherGuardNotice && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700 text-left">
              🔒 {teacherGuardNotice}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
