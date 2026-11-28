import React from 'react';
import {
  CheckCircle2,
  CheckSquare,
  Compass,
  Flame,
  Lock,
  Play,
  Sparkles,
  Unlock,
} from 'lucide-react';
import type {
  AIRecommendation,
  DailyRoutineProgress,
  LearningLog,
  MainTab,
  ReadingPassage,
  StudentProfile,
  TopicCategory,
} from '../types/ssokdok';
import { BUKDODUM_CITATION_TEXT, getLevelInfo } from '../data/sampleData';
import { getBalancedPassageRecommendations } from '../services/openaiService';

interface DashboardViewProps {
  student: StudentProfile;
  logs: LearningLog[];
  passages: ReadingPassage[];
  currentPassage: ReadingPassage;
  routineProgress: DailyRoutineProgress;
  isUnlocked: boolean;
  recommendation: AIRecommendation | null;
  loadingRec: boolean;
  onRefreshRecommendation: () => void;
  onNavigate: (tab: MainTab) => void;
  onStartRecommendedPassage: (passageId: string) => void;
  onJumpToRoutineStep: (step: 'read' | 'vocab' | 'quiz') => void;
  onOpenFinishSummary: () => void;
}

const ALL_TOPICS: { name: TopicCategory; emoji: string }[] = [
  { name: '문학·인문', emoji: '📚' },
  { name: '사회·시사', emoji: '📰' },
  { name: '과학·기술', emoji: '🔬' },
  { name: '예술·문화', emoji: '🎨' },
  { name: '환경·경제', emoji: '🌱' },
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  student,
  logs,
  passages,
  currentPassage,
  routineProgress,
  isUnlocked,
  recommendation,
  loadingRec,
  onRefreshRecommendation,
  onNavigate,
  onStartRecommendedPassage,
  onJumpToRoutineStep,
  onOpenFinishSummary,
}) => {
  const levelInfo = getLevelInfo(student.totalXp);
  const dailyPercent = Math.min(
    100,
    Math.round((student.todayXp / Math.max(1, student.dailyGoalXp)) * 100)
  );

  // 편독 탈출 도장판 + 관심/안읽은 분야 균형 추천 계산
  const balanced = getBalancedPassageRecommendations(student, logs, passages);
  const readSet = new Set(balanced.readCategories);
  const stampCount = balanced.readCategories.length;

  const coreSteps: {
    stepNum: number;
    stepKey: 'read' | 'vocab' | 'quiz';
    emoji: string;
    title: string;
    desc: string;
    done: boolean;
    canEnter: boolean;
  }[] = [
    {
      stepNum: 1,
      stepKey: 'read',
      emoji: '📖',
      title: '짧은 글 읽기',
      desc: `${currentPassage.unitNumber}단원 '${currentPassage.unitConcept}' 본문 읽기`,
      done: routineProgress.step1ReadDone,
      canEnter: true,
    },
    {
      stepNum: 2,
      stepKey: 'vocab',
      emoji: '🔍',
      title: '어휘·한자어 확인',
      desc: '지문 속 핵심 어휘·한자어 어원·비유 풀이 확인',
      done: routineProgress.step2VocabDone,
      canEnter: routineProgress.step1ReadDone,
    },
    {
      stepNum: 3,
      stepKey: 'quiz',
      emoji: '✏️',
      title: '맥락 이해 퀴즈',
      desc: '객관식·OX 퀴즈 풀고 해설 확인하기',
      done: routineProgress.step3QuizDone,
      canEnter: routineProgress.step1ReadDone && routineProgress.step2VocabDone,
    },
  ];

  const extensionItems: {
    tab: MainTab;
    emoji: string;
    title: string;
    desc: string;
    xp: string;
    accent: string;
  }[] = [
    {
      tab: 'crossword',
      emoji: '🧩',
      title: '십자말풀이 미니게임',
      desc: '북돋움 단원 핵심 어휘를 가로·세로 퍼즐로 복습',
      xp: '+25 XP',
      accent: 'hover:border-violet-400',
    },
    {
      tab: 'debate',
      emoji: '🗣️',
      title: '생각 키우는 토론 거리',
      desc: '단원 논제 찬반 투표 & AI 토론 관점 피드백',
      xp: '+15 XP',
      accent: 'hover:border-amber-400',
    },
    {
      tab: 'career',
      emoji: '🧭',
      title: '진로 및 직업 인터뷰',
      desc: '인터뷰 읽기(+5 XP) & AI 멘토 질문(+5 XP)',
      xp: '+10 XP',
      accent: 'hover:border-rose-400',
    },
    {
      tab: 'trivia',
      emoji: '💡',
      title: '교과 연계 1분 상식',
      desc: '배경지식을 넓히는 융합 상식 카드 & 퀴즈',
      xp: '+15 XP',
      accent: 'hover:border-sky-400',
    },
  ];

  const handleClickStampTopic = (topic: TopicCategory) => {
    const match =
      passages.find((p) => p.category === topic && !student.completedIds.includes(p.id)) ||
      passages.find((p) => p.category === topic);
    if (match) {
      onStartRecommendedPassage(match.id);
    } else {
      onNavigate('reading');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* 1. 상단 히어로 배너 */}
      <section className="rounded-[28px] bg-gradient-to-r from-emerald-600 to-teal-500 text-white p-6 sm:p-7 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/20 text-xs font-extrabold">
              <span>📘 {BUKDODUM_CITATION_TEXT}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black">
              {student.avatarEmoji} {student.name}의 아침 쏙독 루틴
            </h1>
            <p className="text-xs sm:text-sm text-emerald-50 font-semibold">
              {levelInfo.emoji} Lv.{levelInfo.level} {levelInfo.title} · 누적 {student.totalXp} XP ·{' '}
              {isUnlocked
                ? '🔓 모든 자투리 확장 활동이 열렸어요!'
                : '필수 1~3단계를 완료하면 확장 활동이 열려요!'}
            </p>
          </div>

          <div className="bg-white text-slate-800 rounded-2xl p-4 sm:min-w-[230px] space-y-2 shadow-xs">
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="flex items-center gap-1 text-orange-600">
                <Flame className="w-4 h-4 fill-orange-500 text-orange-500" />
                {student.streakDays}일 연속
              </span>
              <span className="text-emerald-700">
                오늘 {student.todayXp} / {student.dailyGoalXp} XP ({dailyPercent}%)
              </span>
            </div>
            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${dailyPercent}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. [최상단 배치] 편독 탈출! 5대 분야 골고루 독서 도장판 & 균형 맞춤 추천 */}
      <section className="bg-white rounded-[28px] p-5 sm:p-6 border-2 border-amber-300 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black px-2.5 py-0.5 rounded-lg bg-amber-100 text-amber-900">
                🏅 {stampCount}/5 분야 정복
              </span>
              <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-1">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>편독 탈출! 5대 분야 골고루 독서 도장판</span>
              </h2>
            </div>
            <p className="text-xs text-slate-500 font-semibold mt-0.5">
              도장을 누르면 해당 분야의 글을 바로 읽을 수 있어요! 좋아하는 분야와 안 읽어본 분야를 골고루 추천해 드려요.
            </p>
          </div>

          <button
            onClick={() => onNavigate('mypage')}
            className="text-xs font-extrabold px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 cursor-pointer"
          >
            선호 분야 바꾸기 (마이페이지)
          </button>
        </div>

        {/* 5대 분야 인터랙티브 도장판 */}
        <div className="grid grid-cols-5 gap-2">
          {ALL_TOPICS.map((topic) => {
            const stamped = readSet.has(topic.name);
            const isPreferred = student.interests.includes(topic.name);
            return (
              <button
                key={topic.name}
                onClick={() => handleClickStampTopic(topic.name)}
                className={`p-2.5 sm:p-3 rounded-2xl border-2 text-center space-y-1 transition-all hover:scale-[1.02] cursor-pointer ${
                  stamped
                    ? 'bg-amber-50 border-amber-400 text-amber-950 shadow-2xs'
                    : 'bg-[#faf8f2] border-dashed border-slate-300 text-slate-500 hover:border-emerald-400'
                }`}
              >
                <div className="text-2xl">{stamped ? '🏅' : topic.emoji}</div>
                <p className="text-[11px] sm:text-xs font-black truncate">{topic.name}</p>
                <span className="inline-block text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-white/80">
                  {stamped ? '완료!' : isPreferred ? '선호 ⭐' : '미탐험'}
                </span>
              </button>
            );
          })}
        </div>

        {/* 균형 독서 2종 추천 카드: [흥미 유지] + [편독 탈출 새 분야 도전] */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          {balanced.interestPassage && (
            <div className="p-4 rounded-2xl bg-emerald-50/70 border-2 border-emerald-200 flex flex-col justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-black text-emerald-800">
                  <span>⭐ 흥미 유지! 내 관심 분야 추천</span>
                  <span className="px-2 py-0.5 rounded-md bg-white">
                    {balanced.interestPassage.category}
                  </span>
                </div>
                <h3 className="text-sm font-black text-slate-900">
                  {balanced.interestPassage.title}
                </h3>
                <p className="text-xs text-slate-600">{balanced.interestReason}</p>
              </div>
              <button
                onClick={() => onStartRecommendedPassage(balanced.interestPassage!.id)}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer"
              >
                관심 분야 글 바로 읽기 ▶
              </button>
            </div>
          )}

          {balanced.explorePassage && (
            <div className="p-4 rounded-2xl bg-sky-50/80 border-2 border-sky-200 flex flex-col justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-black text-sky-800">
                  <span>🌱 편독 탈출! 새로운 분야 도전</span>
                  <span className="px-2 py-0.5 rounded-md bg-white">
                    {balanced.explorePassage.category}
                  </span>
                </div>
                <h3 className="text-sm font-black text-slate-900">
                  {balanced.explorePassage.title}
                </h3>
                <p className="text-xs text-slate-600">{balanced.exploreReason}</p>
              </div>
              <button
                onClick={() => onStartRecommendedPassage(balanced.explorePassage!.id)}
                className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-black cursor-pointer"
              >
                새 분야 도장 찍으러 가기 ▶
              </button>
            </div>
          )}
        </div>

        {/* AI 코치 한 줄 조언 */}
        <div className="p-3.5 rounded-2xl bg-[#faf8f2] border border-[#e7e2d3] flex items-center justify-between gap-3">
          <p className="text-xs text-slate-700 font-semibold">
            🤖 <strong>AI 쏙독 코치:</strong> {recommendation?.summary}
          </p>
          <button
            onClick={onRefreshRecommendation}
            disabled={loadingRec}
            className="shrink-0 text-[11px] font-extrabold text-sky-700 hover:underline cursor-pointer"
          >
            {loadingRec ? '분석 중...' : '새 추천'}
          </button>
        </div>
      </section>

      {/* 3. [5분 기본 루틴] 순차 1~3단계 */}
      <section className="bg-white rounded-[28px] p-6 border-2 border-[#e7e2d3] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-lg">
              STEP A · 필수 코스
            </span>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 mt-1">
              🚀 5분 기본 루틴 (1~3단계 순차 진행)
            </h2>
          </div>
          <span className="text-xs font-bold text-slate-500">
            현재 단원: {currentPassage.title}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {coreSteps.map((item) => (
            <button
              key={item.stepNum}
              onClick={() => {
                if (item.canEnter) {
                  onJumpToRoutineStep(item.stepKey);
                } else {
                  const firstMissing = !routineProgress.step1ReadDone ? 'read' : 'vocab';
                  onJumpToRoutineStep(firstMissing);
                }
              }}
              className={`btn-3d text-left p-5 rounded-3xl border-2 transition-all flex flex-col justify-between gap-4 cursor-pointer ${
                item.done
                  ? 'bg-emerald-50/70 border-emerald-400'
                  : item.canEnter
                  ? 'bg-[#faf8f2] border-emerald-500 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-80'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-xl bg-white text-xs font-black text-slate-700 border border-slate-100">
                  {item.stepNum}단계
                </span>
                {item.done ? (
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-600">
                    <CheckCircle2 className="w-4 h-4" /> 완료
                  </span>
                ) : item.canEnter ? (
                  <span className="text-xs font-extrabold text-emerald-700 bg-white px-2.5 py-0.5 rounded-lg">
                    진행 가능
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-400">
                    <Lock className="w-3.5 h-3.5" /> 이전 단계 필요
                  </span>
                )}
              </div>

              <div className="space-y-1">
                <div className="text-3xl">{item.emoji}</div>
                <h3 className="text-base font-black text-slate-900 pt-1">{item.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
              </div>

              <div className="w-full py-2.5 rounded-xl bg-white font-extrabold text-xs text-center text-slate-800 flex items-center justify-center gap-1 border border-slate-200">
                <Play className="w-3.5 h-3.5 fill-emerald-600 text-emerald-600" />
                <span>
                  {item.done ? '다시 보기' : item.canEnter ? '지금 시작하기' : '순서대로 시작'}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. [자투리 확장 활동] (1~3단계 완료 시 잠금 해제!) */}
      <section className="bg-white rounded-[28px] p-6 border-2 border-[#e7e2d3] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span
              className={`text-xs font-black px-2.5 py-0.5 rounded-lg ${
                isUnlocked ? 'bg-violet-100 text-violet-800' : 'bg-amber-100 text-amber-900'
              }`}
            >
              {isUnlocked ? '🔓 잠금 해제 완료!' : '🔒 1~3단계 완료 시 자동 해제'}
            </span>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 mt-1">
              ✨ 자투리 확장 활동 (심화 복습 & 생각 넓히기)
            </h2>
          </div>
          {isUnlocked ? (
            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-600">
              <Unlock className="w-4 h-4" /> 모든 코너 자유 이용 가능
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700">
              <Compass className="w-4 h-4" /> 1~3단계 후 열려요
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {extensionItems.map((ext) => (
            <button
              key={ext.tab}
              onClick={() => onNavigate(ext.tab)}
              className={`btn-3d text-left p-5 rounded-3xl border-2 transition-all flex items-center gap-4 cursor-pointer ${
                isUnlocked
                  ? `bg-[#faf8f2] border-[#e7e2d3] ${ext.accent}`
                  : 'bg-slate-50 border-dashed border-slate-300 opacity-85 hover:border-amber-400'
              }`}
            >
              <div className="relative w-14 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-3xl shrink-0">
                <span>{ext.emoji}</span>
                {!isUnlocked && (
                  <span className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-xs">
                    <Lock className="w-3.5 h-3.5" />
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-black text-sm sm:text-base text-slate-900 truncate">
                    {ext.title}
                  </h3>
                  <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-lg bg-white border border-slate-200 text-slate-700 shrink-0">
                    {ext.xp}
                  </span>
                </div>
                <p className="text-xs text-slate-500 line-clamp-1">{ext.desc}</p>
              </div>
            </button>
          ))}
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={onOpenFinishSummary}
            className="btn-3d inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs sm:text-sm cursor-pointer"
          >
            <CheckSquare className="w-4 h-4 text-emerald-400" />
            <span>오늘의 학습 종료 및 마무리 요약 보기</span>
          </button>
        </div>
      </section>
    </div>
  );
};
