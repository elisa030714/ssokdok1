import React from 'react';
import { Award, Sparkles, Star } from 'lucide-react';
import type { RewardCelebration } from '../types/ssokdok';

interface RewardModalProps {
  celebration: RewardCelebration | null;
  onClose: () => void;
}

export const RewardModal: React.FC<RewardModalProps> = ({ celebration, onClose }) => {
  if (!celebration) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-[32px] max-w-sm w-full p-7 text-center shadow-2xl border-2 border-amber-300 space-y-5">
        <div className="w-20 h-20 mx-auto rounded-full bg-amber-100 flex items-center justify-center text-4xl shadow-inner">
          🎉
        </div>

        <div className="space-y-1.5">
          <h2 className="text-2xl font-black text-slate-900">{celebration.title}</h2>
          <p className="text-sm font-semibold text-slate-600">{celebration.subtitle}</p>
        </div>

        <div className="py-3 px-5 rounded-2xl bg-emerald-50 border-2 border-emerald-200 inline-flex items-center gap-2">
          <Star className="w-6 h-6 fill-amber-400 text-amber-500" />
          <span className="text-2xl font-black text-emerald-700">+{celebration.xpEarned} XP 획득!</span>
        </div>

        {celebration.leveledUpTo && (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-100 to-yellow-100 border border-amber-300 space-y-1">
            <div className="flex items-center justify-center gap-1 text-xs font-extrabold text-amber-800">
              <Sparkles className="w-4 h-4" />
              <span>축하해요! 레벨 업!</span>
            </div>
            <p className="text-lg font-black text-slate-900">
              {celebration.leveledUpTo.emoji} Lv.{celebration.leveledUpTo.level}{' '}
              {celebration.leveledUpTo.title}
            </p>
          </div>
        )}

        {celebration.newBadge && (
          <div className="p-3 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center gap-2 text-xs font-extrabold text-sky-800">
            <Award className="w-4 h-4 text-sky-600" />
            <span>새 배지 획득: "{celebration.newBadge}"</span>
          </div>
        )}

        <button
          onClick={onClose}
          className="btn-3d w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-base shadow-[0_4px_0_#15803d] cursor-pointer"
        >
          신난다! 계속하기
        </button>
      </div>
    </div>
  );
};
