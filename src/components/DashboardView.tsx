import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Flame,
  Play,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import type {
  AIRecommendation,
  DifficultyLevel,
  LearningLog,
  MainTab,
  StudentProfile,
  TopicCategory,
} from '../types/ssokdok';
import { getLevelInfo } from '../data/sampleData';

interface DashboardViewProps {
  student: StudentProfile;
  logs: LearningLog[];
  recommendation: AIRecommendation | null;
  loadingRec: boolean;
  onRefreshRecommendation: () => void;
  onNavigate: (tab: MainTab) => void;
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
  recommendation,
  loadingRec,
  onRefreshRecommendation,
  onNavigate,
  onChangeDifficulty,
  onToggleInterest,
}) => {
  const [showLevelCustomize, setShowLevelCustomize] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const levelInfo = getLevelInfo(student.totalXp);
  const dailyPercent = Math.min(100, Math.round((student.todayXp / student.dailyGoalXp) * 100));

  // 오늘 어떤 활동을 완료했는지 확인 (듀오링고식 3단계 루틴 징검다리용)
  const hasDoneReading =
    logs.some((l) => l.activityType === 'reading') ||
    student.completedIds.some((id) => id.startsWith('passage-') || id.startsWith('ai-'));
  const hasDoneTrivia =
    logs.some((l) => l.activityType === 'trivia') ||
    student.completedIds.some((id) => id.startsWith('trivia-'));
  const hasDoneGameOrDebate =
    logs.some((l) => l.activityType === 'crossword' || l.activityType === 'debate') ||
    student.completedIds.some((id) => id.startsWith('cw-'));

  // 편독 방지를 위한 5대 분야 독서 스탬프 집계 (계획서 취지: 관심 분야 편중 해소)
  const readCategories = new Set(
    logs.map((l) => l.category).filter(Boolean) as string[]
  );

  const routineSteps: {
    step: number;
    emoji: string;
    title: string;
    desc: string;
    xp: string;
    done: boolean;
    tab: MainTab;
    accent: string;
  }[] = [
    {
      step: 1,
      emoji: '📖',
      title: '오늘의 짧은 글 읽기',
      desc: '어려운 단어·한자어를 톡톡 누르고 퀴즈 풀기',
      xp: '+30 XP',
      done: hasDoneReading,
      tab: 'reading',
      accent: 'border-emerald-300 bg-emerald-50/70',
    },
    {
      step: 2,
      emoji: '💡',
      title: '1분 교과 상식 쏙!',
      desc: '사회·과학·예술 재미있는 배경지식 채우기',
      xp: '+15 XP',
      done: hasDoneTrivia,
      tab: 'trivia',
      accent: 'border-sky-300 bg-sky-50/70',
    },
    {
      step: 3,
      emoji: '🧩',
      title: '십자말풀이 미니게임',
      desc: '오늘 배운 어휘를 게임으로 신나게 복습하기',
      xp: '+25 XP',
      done: hasDoneGameOrDebate,
      tab: 'crossword',
      accent: 'border-violet-300 bg-violet-50/70',
    },
  ];

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* 1. 한눈에 보이는 내 상태 & 오늘의 목표 바 */}
      <section className="rounded-[28px] bg-gradient-to-r from-emerald-500 to-teal-500 text-white p-6 sm:p-7 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-3xl bg-white/20 flex items-center justify-center text-4xl shrink-0">
              {student.avatarEmoji}
            </div>
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-extrabold">
                <span>
                  {levelInfo.emoji} Lv.{levelInfo.level} {levelInfo.title}
                </span>
                <span>·</span>
                <span>{student.grade}</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black">
                {student.name}의 오늘 쏙독 미션!
              </h1>
              <p className="text-xs sm:text-sm text-emerald-50 font-semibold">
                {dailyPercent >= 100
                  ? '🎉 와아! 오늘 목표를 달성했어요! 내일도 만나요!'
                  : `오늘 목표까지 ${Math.max(0, student.dailyGoalXp - student.todayXp)} XP 남았어요!`}
              </p>
            </div>
          </div>

          <div className="bg-white text-slate-800 rounded-2xl p-4 sm:min-w-[220px] space-y-2 shadow-xs">
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="flex items-center gap-1 text-orange-600">
                <Flame className="w-4 h-4 fill-orange-500 text-orange-500" />
                {student.streakDays}일 연속
              </span>
              <span className="text-emerald-700">
                {student.todayXp} / {student.dailyGoalXp} XP
              </span>
            </div>
            <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${dailyPercent}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. 듀오링고 스타일: 오늘의 3단계 쏙독 징검다리 (핵심 화면!) */}
      <section className="bg-white rounded-[28px] p-6 border-2 border-[#e7e2d3] space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900">
              🚀 순서대로 톡톡! 오늘의 5분 코스
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              1번부터 차례대로 눌러서 오늘의 별(XP)을 모아 보세요.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {routineSteps.map((item) => (
            <button
              key={item.step}
              onClick={() => onNavigate(item.tab)}
              className={`btn-3d text-left p-5 rounded-3xl border-2 transition-all flex flex-col justify-between gap-4 cursor-pointer ${
                item.done
                  ? 'bg-slate-50 border-emerald-400'
                  : `${item.accent} hover:scale-[1.01] shadow-xs`
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-xl bg-white text-xs font-black text-slate-700 shadow-2xs">
                  {item.step}단계
                </span>
                {item.done ? (
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-600">
                    <CheckCircle2 className="w-4 h-4" /> 완료!
                  </span>
                ) : (
                  <span className="text-xs font-extrabold text-emerald-700 bg-white px-2.5 py-1 rounded-xl">
                    {item.xp}
                  </span>
                )}
              </div>

              <div className="space-y-1">
                <div className="text-3xl">{item.emoji}</div>
                <h3 className="text-base font-black text-slate-900 pt-1">{item.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
              </div>

              <div className="w-full py-2.5 rounded-xl bg-white font-extrabold text-xs text-center text-slate-800 flex items-center justify-center gap-1 shadow-2xs">
                <Play className="w-3.5 h-3.5 fill-emerald-600 text-emerald-600" />
                <span>{item.done ? '한 번 더 해보기' : '지금 시작하기'}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. 더 신나는 교양 놀이터 (찬반 투표 & 직업 인터뷰 큰 버튼 2개) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          onClick={() => onNavigate('debate')}
          className="btn-3d text-left bg-white hover:border-amber-400 border-2 border-[#e7e2d3] rounded-[28px] p-5 flex items-center gap-4 cursor-pointer"
        >
          <div className="w-14 h-14 rounded-2xl bg-amber-100 flex items-center justify-center text-3xl shrink-0">
            🗣️
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="font-black text-base text-slate-900">또래 생각 찬반 투표</h3>
              <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-lg bg-amber-50 text-amber-700">
                +15 XP
              </span>
            </div>
            <p className="text-xs text-slate-500">
              내 생각은 찬성? 반대? 친구들의 의견도 구경해요!
            </p>
          </div>
        </button>

        <button
          onClick={() => onNavigate('career')}
          className="btn-3d text-left bg-white hover:border-rose-400 border-2 border-[#e7e2d3] rounded-[28px] p-5 flex items-center gap-4 cursor-pointer"
        >
          <div className="w-14 h-14 rounded-2xl bg-rose-100 flex items-center justify-center text-3xl shrink-0">
            🧭
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="font-black text-base text-slate-900">꿈 찾는 직업 인터뷰</h3>
              <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-lg bg-rose-50 text-rose-700">
                +20 XP
              </span>
            </div>
            <p className="text-xs text-slate-500">
              멋진 미래 직업 멘토들의 생생한 인터뷰를 만나 봐요!
            </p>
          </div>
        </button>
      </section>

      {/* 4. AI 코치 응원 말풍선 & 편독 방지 골고루 도장판 */}
      <section className="bg-white rounded-[28px] p-5 sm:p-6 border-2 border-[#e7e2d3] space-y-5">
        {/* AI 코치 말풍선 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-sky-50 border border-sky-200">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white flex items-center justify-center text-2xl shrink-0 shadow-2xs">
              🤖
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-sky-800">AI 쏙독 코치의 추천</span>
                <button
                  onClick={onRefreshRecommendation}
                  disabled={loadingRec}
                  className="text-[11px] font-bold text-sky-600 underline cursor-pointer"
                >
                  {loadingRec ? '생각 중...' : '새로고침'}
                </button>
              </div>
              <p className="text-xs sm:text-sm font-semibold text-slate-700 leading-relaxed">
                {recommendation?.summary || '좋아하는 주제부터 시작해 다양한 분야로 넓혀 가 봐요!'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowLevelCustomize((v) => !v)}
            className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-sky-200 text-xs font-extrabold text-slate-700 hover:bg-sky-100 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>내 수준·관심사 바꾸기</span>
          </button>
        </div>

        {/* 접이식 수준 & 관심사 설정 (평소엔 숨겨서 화면을 깔끔하게 유지!) */}
        {showLevelCustomize && (
          <div className="p-4 rounded-2xl bg-[#faf8f2] border border-[#e7e2d3] space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-extrabold text-slate-600">내 학년(난이도) 고르기</p>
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
              <p className="text-xs font-extrabold text-slate-600">좋아하는 주제 고르기</p>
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

        {/* 편독 방지! 5대 분야 골고루 독서 도장판 */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-black text-slate-800 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>편독 탈출! 골고루 독서 도장판</span>
            </p>
            <span className="text-xs font-bold text-slate-400">
              좋아하는 분야뿐 아니라 모든 도장을 모아 봐요!
            </span>
          </div>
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

        {/* 접이식 내 배지 & 최근 학습 기록장 */}
        <div className="pt-2 border-t border-slate-100">
          <button
            onClick={() => setShowHistory((v) => !v)}
            className="w-full flex items-center justify-between text-xs font-extrabold text-slate-600 hover:text-slate-900 py-1 cursor-pointer"
          >
            <span>
              🏅 모은 배지 {student.badges.length}개 · 최근 학습 기록 {logs.length}건 보기
            </span>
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
                  {logs.slice(0, 5).map((l) => (
                    <div key={l.id} className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-700 truncate">{l.targetTitle}</span>
                      <span className="font-extrabold text-emerald-600 shrink-0 ml-2">
                        {typeof l.score === 'number' ? `정답 ${l.score}% · ` : ''}+{l.xpEarned} XP
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
