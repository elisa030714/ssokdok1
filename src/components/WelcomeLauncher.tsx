import React from 'react';
import {
  AlertTriangle,
  Flame,
  GraduationCap,
  LogOut,
  Play,
  Star,
} from 'lucide-react';
import type {
  DailyRoutineProgress,
  ReadingPassage,
  StudentProfile,
  UserRole,
} from '../types/ssokdok';
import { BUKDODUM_CITATION_TEXT, getLevelInfo } from '../data/sampleData';

interface WelcomeLauncherProps {
  student: StudentProfile;
  currentPassage: ReadingPassage;
  routineProgress: DailyRoutineProgress;
  isFirebaseReady: boolean;
  missingEnvKeys: string[];
  isGoogleLoggedIn: boolean;
  userRole: UserRole | null;
  onGoogleLogin: () => Promise<void>;
  onGoogleLogout: () => Promise<void>;
  onEnterStudent: () => void;
  onEnterTeacher: () => void;
}

export const WelcomeLauncher: React.FC<WelcomeLauncherProps> = ({
  student,
  currentPassage,
  routineProgress,
  isFirebaseReady,
  missingEnvKeys,
  isGoogleLoggedIn,
  userRole,
  onGoogleLogin,
  onGoogleLogout,
  onEnterStudent,
  onEnterTeacher,
}) => {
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

  return (
    <div className="min-h-screen bg-[#faf8f2] flex flex-col items-center justify-center p-4 sm:p-6 space-y-4">
      {!isFirebaseReady && (
        <div className="max-w-lg w-full p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 text-left space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-black text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Firebase 환경변수 설정 안내</span>
          </div>
          <p className="text-[11px] text-amber-800 leading-relaxed">
            <code>.env</code>에 <strong>{missingEnvKeys.join(', ')}</strong> 항목을 입력하면 Google 로그인 및 Firestore 저장이 활성화됩니다.
          </p>
        </div>
      )}

      <div className="max-w-lg w-full bg-white rounded-[32px] p-6 sm:p-8 border-2 border-[#e7e2d3] shadow-lg space-y-6 text-center">
        {/* 상단 브랜드 & 출처 배지 */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold">
            <span>📘 {BUKDODUM_CITATION_TEXT} 기반</span>
          </div>

          <div className="pt-2 flex justify-center">
            {isGoogleLoggedIn && student.photoURL ? (
              <img
                src={student.photoURL}
                alt={student.name}
                className="w-20 h-20 rounded-full object-cover border-4 border-emerald-200 shadow-xs"
              />
            ) : (
              <div className="w-20 h-20 rounded-3xl bg-emerald-50 border-2 border-emerald-200 flex items-center justify-center text-4xl">
                {isGoogleLoggedIn ? student.avatarEmoji : '🌱'}
              </div>
            )}
          </div>

          {!isGoogleLoggedIn ? (
            <>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
                하루 5분 문해력 루틴, 쏙독
              </h1>
              <p className="text-sm font-semibold text-slate-500">
                Google 계정으로 로그인하여 오늘의 학습을 시작하세요.
              </p>
            </>
          ) : (
            <>
              <h1 className="text-2xl font-black text-slate-900">
                반가워요, {student.name}!
              </h1>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-sky-50 border border-sky-200 text-xs font-extrabold text-sky-800">
                <span>{student.email}</span>
                <span>·</span>
                <span className={userRole === 'teacher' ? 'text-rose-700' : 'text-emerald-700'}>
                  {userRole === 'teacher' ? '👩‍🏫 교사 계정' : '🎒 학생 계정'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-mono select-all">
                내 UID: {student.id}
              </p>
            </>
          )}
        </div>

        {/* 로그인 전: Google 로그인 버튼만 표시 */}
        {!isGoogleLoggedIn ? (
          <div className="space-y-3 pt-1">
            <button
              type="button"
              onClick={onGoogleLogin}
              className="btn-3d w-full py-4 px-6 rounded-2xl border-2 border-sky-400 bg-sky-500 hover:bg-sky-600 text-white text-base font-black flex items-center justify-center gap-2.5 shadow-[0_5px_0_#0284c7] cursor-pointer"
            >
              <span className="w-7 h-7 rounded-full bg-white flex items-center justify-center font-black text-sky-600 text-sm">
                G
              </span>
              <span>Google 로그인</span>
            </button>
          </div>
        ) : (
          /* 로그인 후: 요약 정보 + 역할별 입장 버튼 + 로그아웃 버튼 */
          <div className="space-y-5">
            {/* 연속 학습일 · 누적 XP · 오늘 목표 */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-3 rounded-2xl bg-orange-50 border-2 border-orange-200 flex flex-col items-center">
                <span className="text-[11px] font-extrabold text-orange-700 flex items-center gap-0.5">
                  <Flame className="w-3.5 h-3.5 fill-orange-500 text-orange-500" /> 연속일
                </span>
                <p className="text-xl font-black text-orange-600 mt-0.5">{student.streakDays}일</p>
              </div>

              <div className="p-3 rounded-2xl bg-amber-50 border-2 border-amber-200 flex flex-col items-center">
                <span className="text-[11px] font-extrabold text-amber-800 flex items-center gap-0.5">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" /> Lv.{levelInfo.level}
                </span>
                <p className="text-xl font-black text-amber-800 mt-0.5">{student.totalXp} XP</p>
              </div>

              <div className="p-3 rounded-2xl bg-emerald-50 border-2 border-emerald-200 flex flex-col items-center">
                <span className="text-[11px] font-extrabold text-emerald-700">오늘 목표</span>
                <p className="text-xl font-black text-emerald-700 mt-0.5">{dailyPercent}%</p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#faf8f2] border border-[#e7e2d3] text-xs font-bold text-slate-600 flex items-center justify-between">
              <span className="truncate">
                📌 {currentPassage.unitNumber}단원 '{currentPassage.unitConcept}'
              </span>
              <span className="text-emerald-700 shrink-0 ml-2">{doneCount}/3단계 완료</span>
            </div>

            {/* 역할별 입장 버튼 분기:
                - 교사 계정(userRole === 'teacher'): '교사 입장' + '학생 입장' 모두 표시
                - 학생 계정(userRole !== 'teacher'): '학생 입장'만 표시 */}
            <div className="space-y-3">
              {userRole === 'teacher' && (
                <button
                  type="button"
                  onClick={onEnterTeacher}
                  className="btn-3d w-full py-4 px-6 rounded-2xl bg-slate-900 hover:bg-slate-800 text-amber-300 font-black text-base sm:text-lg shadow-[0_5px_0_#0f172a] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <GraduationCap className="w-5 h-5" />
                  <span>교사 입장</span>
                </button>
              )}

              <button
                type="button"
                onClick={onEnterStudent}
                className="btn-3d w-full py-4 px-6 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-base sm:text-lg shadow-[0_5px_0_#15803d] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-5 h-5 fill-white" />
                <span>학생 입장</span>
              </button>

              <button
                type="button"
                onClick={onGoogleLogout}
                className="w-full py-3 px-4 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-rose-50 hover:text-rose-700 text-xs sm:text-sm font-extrabold text-slate-600 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>로그아웃</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
