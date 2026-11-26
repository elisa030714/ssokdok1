import React from 'react';
import { ArrowRight, CheckCircle2, Lock, X } from 'lucide-react';
import type { DailyRoutineProgress } from '../types/ssokdok';

interface LockGuardModalProps {
  isOpen: boolean;
  lockedFeatureName: string;
  routineProgress: DailyRoutineProgress;
  onGoToMissingStep: (step: 'read' | 'vocab' | 'quiz') => void;
  onClose: () => void;
}

export const LockGuardModal: React.FC<LockGuardModalProps> = ({
  isOpen,
  lockedFeatureName,
  routineProgress,
  onGoToMissingStep,
  onClose,
}) => {
  if (!isOpen) return null;

  const missingStep: { key: 'read' | 'vocab' | 'quiz'; label: string } = !routineProgress.step1ReadDone
    ? { key: 'read', label: '1단계: 짧은 글 읽기' }
    : !routineProgress.step2VocabDone
    ? { key: 'vocab', label: '2단계: 어휘·맥락/한자어 확인' }
    : { key: 'quiz', label: '3단계: 맥락 이해 퀴즈 및 해설 확인' };

  const steps = [
    { label: '1단계: 짧은 글 읽기 완료', done: routineProgress.step1ReadDone },
    { label: '2단계: 어휘·맥락/한자어 확인', done: routineProgress.step2VocabDone },
    { label: '3단계: 맥락 이해 퀴즈 및 해설 확인', done: routineProgress.step3QuizDone },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-[32px] max-w-md w-full p-6 sm:p-7 shadow-2xl border-2 border-amber-300 space-y-5">
        <div className="flex items-start justify-between">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-1.5">
          <h2 className="text-xl font-black text-slate-900">
            '{lockedFeatureName}' 코너가 아직 잠겨 있어요!
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
            오늘의 <strong>5분 기본 루틴(1~3단계)</strong>을 순서대로 모두 마치면 십자말풀이·토론·진로·상식 확장 활동이 모두 열립니다.
          </p>
        </div>

        {/* 현재 1~3단계 완료 상태 */}
        <div className="p-4 rounded-2xl bg-[#faf8f2] border border-[#e7e2d3] space-y-2.5">
          {steps.map((s, idx) => (
            <div key={idx} className="flex items-center justify-between text-xs sm:text-sm">
              <span className={s.done ? 'font-bold text-emerald-800' : 'font-bold text-slate-600'}>
                {s.label}
              </span>
              {s.done ? (
                <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-600">
                  <CheckCircle2 className="w-4 h-4" /> 완료
                </span>
              ) : (
                <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800">
                  미완료
                </span>
              )}
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <button
            onClick={() => {
              onClose();
              onGoToMissingStep(missingStep.key);
            }}
            className="btn-3d w-full py-3.5 px-5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-sm sm:text-base shadow-[0_4px_0_#15803d] flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{missingStep.label}(으)로 바로 이동</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};

