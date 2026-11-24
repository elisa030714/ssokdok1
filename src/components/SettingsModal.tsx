import React, { useState } from 'react';
import { CheckCircle2, Database, KeyRound, RotateCcw, X } from 'lucide-react';
import { getSavedOpenAIKey, saveLocalOpenAIKey } from '../services/openaiService';
import { resetLocalDemoData } from '../services/firebaseService';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  storageMode: 'firebase' | 'local';
  onResetDemo: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  storageMode,
  onResetDemo,
}) => {
  const [apiKey, setApiKey] = useState<string>(getSavedOpenAIKey());
  const [savedNotice, setSavedNotice] = useState(false);

  if (!isOpen) return null;

  const handleSaveKey = () => {
    saveLocalOpenAIKey(apiKey);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleReset = () => {
    resetLocalDemoData();
    onResetDemo();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-xl border border-[#e7e2d3] space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900">쏙독 시스템 연결 및 설정</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-500 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Firebase 상태 */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-sm text-slate-800">
              <Database className="w-4 h-4 text-emerald-600" />
              <span>학습 데이터 저장소 (Firebase Firestore)</span>
            </div>
            <span
              className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                storageMode === 'firebase'
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {storageMode === 'firebase' ? 'Firestore 연결됨' : '로컬 데모 모드'}
            </span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            {storageMode === 'firebase'
              ? '학생의 학습 로그, XP, 연속 학습일, 토론 투표/의견이 Firebase Firestore에 실시간 저장됩니다.'
              : '.env에 Firebase 환경 변수가 설정되지 않아 브라우저 localStorage에 안전하게 저장 중입니다. 배포 시 .env 또는 Vercel 환경 변수를 입력하면 자동으로 Firestore가 활성화됩니다.'}
          </p>
        </div>

        {/* OpenAI API Key 설정 */}
        <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-2.5">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-800">
            <KeyRound className="w-4 h-4 text-sky-600" />
            <span>OpenAI API 키 설정 (선택 사항)</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            맞춤형 AI 지문 생성 및 학습 로드맵 추천에 사용됩니다. 키를 입력하지 않아도 내장된 스마트 추천과 큐레이션 지문으로 모든 기능을 사용할 수 있습니다.
          </p>
          <div className="flex gap-2">
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-... (또는 .env VITE_OPENAI_API_KEY 사용)"
              className="flex-1 text-xs px-3 py-2 rounded-xl border border-sky-200 bg-white focus:outline-none focus:ring-2 focus:ring-sky-400"
            />
            <button
              onClick={handleSaveKey}
              className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"
            >
              저장
            </button>
          </div>
          {savedNotice && (
            <p className="flex items-center gap-1 text-xs font-bold text-emerald-600">
              <CheckCircle2 className="w-3.5 h-3.5" /> API 키가 브라우저에 저장되었습니다.
            </p>
          )}
        </div>

        {/* 로컬 데모 초기화 */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-700 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>로컬 학습 기록 초기화</span>
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 text-white text-sm font-bold cursor-pointer"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};
