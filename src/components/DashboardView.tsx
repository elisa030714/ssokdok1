import React, { useState } from 'react';
import {
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Flame,
  Lock,
  Play,
  SlidersHorizontal,
  Sparkles,
  Unlock,
} from 'lucide-react';
import type {
  AIRecommendation,
  DailyRoutineProgress,
  DifficultyLevel,
  LearningLog,
  MainTab,
  ReadingPassage,
  StudentProfile,
  TopicCategory,
} from '../types/ssokdok';
import { BUKDODUM_CITATION_TEXT, getLevelInfo } from '../data/sampleData';

interface DashboardViewProps {
  student: StudentProfile;
  logs: LearningLog[];
  currentPassage: ReadingPassage;
  routineProgress: DailyRoutineProgress;
  isUnlocked: boolean;
  recommendation: AIRecommendation | null;
  loadingRec: boolean;
  onRefreshRecommendation: () => void;
  onNavigate: (tab: MainTab) => void;
  onJumpToRoutineStep: (step: 'read' | 'vocab' | 'quiz') => void;
  onOpenFinishSummary: () => void;
  onChangeDifficulty: (level: DifficultyLevel) => void;
  onToggleInterest: (category: TopicCategory) => void;
}

const ALL_LEVELS: DifficultyLevel[] = ['4학년(기초)', '5학년(표준)', '6학년(심화)'];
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
  currentPassage,
  routineProgress,
  isUnlocked,
  recommendation,
  loadingRec,
  onRefreshRecommendation,
  onNavigate,
  onJumpToRoutineStep,
  onOpenFinishSummary,
  onChangeDifficulty,
  onToggleInterest,
}) => {
  const [showLevelCustomize, setShowLevelCustomize] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const levelInfo = getLevelInfo(student.totalXp);
  const dailyPercent = Math.min(
    100,
    Math.round((student.todayXp / Math.max(1, student.dailyGoalXp)) * 100)
  );

  const readCategories = new Set(
    logs.map((l) => l.category).filter(Boolean) as string[]
  );

  // 5분 기본 루틴 (필수 순차 1~3단계)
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

  // 자투리 확장 활동 (1~3단계 모두 완료 시 잠금 해제)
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
      desc: '단원 주제와 연결된 현직 멘토 Q&A 탐구',
      xp: '+20 XP',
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

      {/* 2. [5분 기본 루틴] 순차 1~3단계 */}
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
                <span>{item.done ? '다시 보기' : item.canEnter ? '지금 시작하기' : '순서대로 시작'}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. [자투리 확장 활동] (1~3단계 완료 시 잠금 해제!) */}
      <section className="bg-white rounded-[28px] p-6 border-2 border-[#e7e2d3] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span
              className={`text-xs font-black px-2.5 py-0.5 rounded-lg ${
                isUnlocked
                  ? 'bg-violet-100 text-violet-800'
                  : 'bg-amber-100 text-amber-900'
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
              <Lock className="w-4 h-4" /> 클릭하면 미완료 단계로 안내해요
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
      </section>

      {/* 4. AI 코치 추천 + 편독 방지 도장판 + 하단 '학습 종료' 버튼 */}
      <section className="bg-white rounded-[28px] p-5 sm:p-6 border-2 border-[#e7e2d3] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-sky-50 border border-sky-200">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white flex items-center justify-center text-2xl shrink-0 shadow-2xs">
              🤖
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-sky-800">AI 쏙독 코치의 학습 가이드</span>
                <button
                  onClick={onRefreshRecommendation}
                  disabled={loadingRec}
                  className="text-[11px] font-bold text-sky-600 underline cursor-pointer"
                >
                  {loadingRec ? '분석 중...' : '새로고침'}
                </button>
              </div>
              <p className="text-xs sm:text-sm font-semibold text-slate-700 leading-relaxed">
                {recommendation?.summary}
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowLevelCustomize((v) => !v)}
            className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-sky-200 text-xs font-extrabold text-slate-700 hover:bg-sky-100 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>수준·관심사 설정</span>
          </button>
        </div>

        {showLevelCustomize && (
          <div className="p-4 rounded-2xl bg-[#faf8f2] border border-[#e7e2d3] space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-extrabold text-slate-600">학년 난이도</p>
              <div className="flex flex-wrap gap-2">
                {ALL_LEVELS.map((lv) => (
                  <button
                    key={lv}
                    onClick={() => onChangeDifficulty(lv)}
                    className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                      student.grade === lv
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white border border-slate-200 text-slate-600'
                    }`}
                  >
                    {lv}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-extrabold text-slate-600">관심 분야</p>
              <div className="flex flex-wrap gap-2">
                {ALL_TOPICS.map((t) => {
                  const active = student.interests.includes(t.name);
                  return (
                    <button
                      key={t.name}
                      onClick={() => onToggleInterest(t.name)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                        active
                          ? 'bg-amber-200 text-amber-950'
                          : 'bg-white border border-slate-200 text-slate-600'
                      }`}
                    >
                      {t.emoji} {t.name} {active ? '✓' : ''}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        <div className="space-y-2.5">
          <p className="text-sm font-black text-slate-800 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>편독 탈출! 5대 분야 골고루 독서 도장판</span>
          </p>
          <div className="grid grid-cols-5 gap-2">
            {ALL_TOPICS.map((topic) => {
              const stamped = readCategories.has(topic.name);
              return (
                <div
                  key={topic.name}
                  className={`p-2.5 rounded-2xl border-2 text-center space-y-1 ${
                    stamped
                      ? 'bg-amber-50 border-amber-300 text-amber-900'
                      : 'bg-slate-50 border-dashed border-slate-200 text-slate-400'
                  }`}
                >
                  <div className="text-xl">{stamped ? '🏅' : topic.emoji}</div>
                  <p className="text-[11px] font-extrabold truncate">{topic.name}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100">
          <button
            onClick={() => setShowHistory((v) => !v)}
            className="w-full flex items-center justify-between text-xs font-extrabold text-slate-600 hover:text-slate-900 py-1 cursor-pointer"
          >
            <span>🏅 획득 배지 {student.badges.length}개 · 최근 학습 로그 {logs.length}건</span>
            {showHistory ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showHistory && (
            <div className="mt-3 space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {student.badges.map((b) => (
                  <span
                    key={b}
                    className="text-xs font-extrabold px-3 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-800"
                  >
                    🏅 {b}
                  </span>
                ))}
              </div>
              {logs.length > 0 && (
                <div className="space-y-1.5 bg-[#faf8f2] p-3.5 rounded-2xl">
                  {logs.slice(0, 6).map((l) => (
                    <div key={l.id} className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-700 truncate">
                        [{l.step}] {l.contentTitle}
                      </span>
                      <span className="font-extrabold text-emerald-600 shrink-0 ml-2">
                        {typeof l.score === 'number' && l.totalQuestions > 0
                          ? `정답 ${l.score}% · `
                          : ''}
                        +{l.xpEarned} XP
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* 하단 '학습 종료' 버튼 */}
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
