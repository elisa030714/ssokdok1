import React from 'react';
import {
  CheckCircle2,
  Cloud,
  Flame,
  HardDrive,
  Home,
  Play,
  Star,
  Trophy,
  X,
} from 'lucide-react';
import type {
  DailyRoutineProgress,
  LearningLog,
  StudentProfile,
} from '../types/ssokdok';
import { getLevelInfo, getTodayDateString } from '../data/sampleData';

interface SessionSummaryModalProps {
  isOpen: boolean;
  student: StudentProfile;
  routineProgress: DailyRoutineProgress;
  logs: LearningLog[];
  isGoogleLoggedIn: boolean;
  storageMode: 'firebase' | 'local';
  onGoHome: () => void;
  onContinueActivity: () => void;
  onClose: () => void;
}

export const SessionSummaryModal: React.FC<SessionSummaryModalProps> = ({
  isOpen,
  student,
  routineProgress,
  logs,
  isGoogleLoggedIn,
  storageMode,
  onGoHome,
  onContinueActivity,
  onClose,
}) => {
  if (!isOpen) return null;

  const today = getTodayDateString();
  const todayLogs = logs.filter((l) => l.createdAt.startsWith(today));
  const quizLogsToday = todayLogs.filter(
    (l) => l.totalQuestions > 0 && typeof l.score === 'number'
  );

  const totalCorrectToday = quizLogsToday.reduce(
    (acc, l) => acc + (l.correctCount ?? 0),
    0
  );
  const totalQuestionsToday = quizLogsToday.reduce(
    (acc, l) => acc + (l.totalQuestions ?? 0),
    0
  );
  const todayQuizAccuracy =
    totalQuestionsToday > 0
      ? Math.round((totalCorrectToday / totalQuestionsToday) * 100)
      : null;

  const levelInfo = getLevelInfo(student.totalXp);
  const goalPercent = Math.min(
    100,
    Math.round((student.todayXp / Math.max(1, student.dailyGoalXp)) * 100)
  );

  const completedCoreCount = [
    routineProgress.step1ReadDone,
    routineProgress.step2VocabDone,
    routineProgress.step3QuizDone,
  ].filter(Boolean).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-[32px] max-w-lg w-full p-6 sm:p-8 shadow-2xl border-2 border-[#e7e2d3] space-y-5 my-auto">
        {/* 상단 헤더 */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-extrabold text-emerald-700">오늘의 쏙독 마무리 리포트</span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                {student.name} 학생, 수고했어요!
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 핵심 지표 3칸: 획득 XP, 연속 학습일, 퀴즈 결과 */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-0.5">
            <p className="text-[11px] font-extrabold text-emerald-700">오늘 획득 XP</p>
            <p className="text-xl font-black text-emerald-800 flex items-center justify-center gap-1">
              <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
              +{student.todayXp}
            </p>
            <p className="text-[10px] text-slate-500 font-bold">
              누적 {student.totalXp} XP (Lv.{levelInfo.level})
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-orange-50 border border-orange-200 text-center space-y-0.5">
            <p className="text-[11px] font-extrabold text-orange-700">연속 학습(Streak)</p>
            <p className="text-xl font-black text-orange-600 flex items-center justify-center gap-1">
              <Flame className="w-4 h-4 fill-orange-500 text-orange-500" />
              {student.streakDays}일째
            </p>
            <p className="text-[10px] text-slate-500 font-bold">일일 목표 {goalPercent}%</p>
          </div>

          <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200 text-center space-y-0.5">
            <p className="text-[11px] font-extrabold text-sky-700">오늘 퀴즈 결과</p>
            <p className="text-xl font-black text-sky-800">
              {todayQuizAccuracy !== null ? `${todayQuizAccuracy}%` : '-'}
            </p>
            <p className="text-[10px] text-slate-500 font-bold">
              {totalQuestionsToday > 0
                ? `${totalCorrectToday}/${totalQuestionsToday}문항 정답`
                : '풀이 전'}
            </p>
          </div>
        </div>

        {/* 완료한 단계 및 활동 요약 */}
        <div className="p-4 rounded-2xl bg-[#faf8f2] border border-[#e7e2d3] space-y-3">
          <div className="flex items-center justify-between text-xs font-black text-slate-800">
            <span>📋 오늘 완료한 단계 및 활동</span>
            <span className="text-emerald-700">기본 루틴 {completedCoreCount}/3단계</span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs">
            <div
              className={`p-2 rounded-xl border text-center font-bold ${
                routineProgress.step1ReadDone
                  ? 'bg-emerald-100 border-emerald-300 text-emerald-900'
                  : 'bg-white border-slate-200 text-slate-400'
              }`}
            >
              1단계 글 읽기 {routineProgress.step1ReadDone ? '✓' : ''}
            </div>
            <div
              className={`p-2 rounded-xl border text-center font-bold ${
                routineProgress.step2VocabDone
                  ? 'bg-emerald-100 border-emerald-300 text-emerald-900'
                  : 'bg-white border-slate-200 text-slate-400'
              }`}
            >
              2단계 어휘·한자 {routineProgress.step2VocabDone ? '✓' : ''}
            </div>
            <div
              className={`p-2 rounded-xl border text-center font-bold ${
                routineProgress.step3QuizDone
                  ? 'bg-emerald-100 border-emerald-300 text-emerald-900'
                  : 'bg-white border-slate-200 text-slate-400'
              }`}
            >
              3단계 맥락 퀴즈 {routineProgress.step3QuizDone ? '✓' : ''}
            </div>
          </div>

          {todayLogs.length > 0 ? (
            <div className="space-y-1.5 max-h-36 overflow-y-auto pt-1 border-t border-[#e7e2d3]">
              {todayLogs.map((log) => (
                <div key={log.id} className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 truncate flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    [{log.step}] {log.contentTitle}
                  </span>
                  <span className="font-extrabold text-emerald-700 shrink-0 ml-2">
                    +{log.xpEarned} XP
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 text-center py-1">
              오늘 완료된 세부 활동 기록이 아직 없어요.
            </p>
          )}
        </div>

        {/* 출석 및 학습 로그 저장 상태 안내 */}
        <div
          className={`p-3.5 rounded-2xl border flex items-center gap-2.5 text-xs font-bold ${
            storageMode === 'firebase' && isGoogleLoggedIn
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          {storageMode === 'firebase' && isGoogleLoggedIn ? (
            <>
              <Cloud className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                출석 및 학습 로그 저장 완료: <strong>Firebase Firestore 클라우드</strong>에 실시간 반영되었습니다.
              </span>
            </>
          ) : (
            <>
              <HardDrive className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                출석 및 학습 로그 저장 완료: 현재 브라우저 <strong>로컬 저장소(localStorage)</strong>에 보관되었습니다. (Google 로그인 시 클라우드 동기화)
              </span>
            </>
          )}
        </div>

        {/* 하단 액션 버튼 2개 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            onClick={onGoHome}
            className="py-3.5 px-4 rounded-2xl bg-[#f5f2e9] hover:bg-[#ebe6d8] text-slate-800 font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>홈으로 돌아가기</span>
          </button>

          <button
            onClick={onContinueActivity}
            className="btn-3d py-3.5 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-sm shadow-[0_4px_0_#15803d] flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>다른 활동 이어하기</span>
          </button>
        </div>
      </div>
    </div>
  );
};

