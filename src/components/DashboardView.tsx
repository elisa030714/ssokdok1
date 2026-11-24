import React from 'react';
import {
  Award,
  BookOpen,
  Compass,
  Flame,
  Grid3X3,
  Lightbulb,
  MessageSquare,
  Play,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import type {
  AIRecommendation,
  DifficultyLevel,
  LearningLog,
  MainTab,
  StudentProfile,
  TopicCategory,
} from '../types/ssokdok';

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
const ALL_TOPICS: TopicCategory[] = [
  '사회·시사',
  '과학·기술',
  '문학·인문',
  '예술·문화',
  '환경·경제',
];

const ACTIVITY_LABELS: Record<string, string> = {
  reading: '지문 읽기',
  quiz: '독해 퀴즈',
  trivia: '교과 상식',
  debate: '토론 참여',
  career: '진로 탐구',
  crossword: '십자말풀이',
};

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
  const dailyPercent = Math.min(100, Math.round((student.todayXp / student.dailyGoalXp) * 100));
  const level = Math.floor(student.totalXp / 100) + 1;
  const quizLogs = logs.filter((l) => typeof l.score === 'number');
  const avgAccuracy =
    quizLogs.length > 0
      ? Math.round(quizLogs.reduce((acc, l) => acc + (l.score ?? 0), 0) / quizLogs.length)
      : null;

  const corners: {
    tab: MainTab;
    title: string;
    desc: string;
    badge: string;
    color: string;
    icon: React.ReactNode;
  }[] = [
    {
      tab: 'reading',
      title: '지문 읽기 · 어휘/한자어',
      desc: '신문·문학·교과 융합 글과 퀴즈 3문제',
      badge: '+30 XP',
      color: 'bg-emerald-50 border-emerald-200 text-emerald-700',
      icon: <BookOpen className="w-6 h-6 text-emerald-600" />,
    },
    {
      tab: 'trivia',
      title: '교과 연계 상식',
      desc: '사회·과학·예술 핵심 상식 한눈에 보기',
      badge: '+15 XP',
      color: 'bg-sky-50 border-sky-200 text-sky-700',
      icon: <Lightbulb className="w-6 h-6 text-sky-600" />,
    },
    {
      tab: 'crossword',
      title: '미니게임: 십자말풀이',
      desc: '가로·세로 힌트로 어휘와 상식 복습하기',
      badge: '+25 XP',
      color: 'bg-violet-50 border-violet-200 text-violet-700',
      icon: <Grid3X3 className="w-6 h-6 text-violet-600" />,
    },
    {
      tab: 'debate',
      title: '생각 키우는 토론 거리',
      desc: '찬반 투표하고 내 의견 한 줄 남기기',
      badge: '+15 XP',
      color: 'bg-amber-50 border-amber-200 text-amber-700',
      icon: <MessageSquare className="w-6 h-6 text-amber-600" />,
    },
    {
      tab: 'career',
      title: '진로 및 직업 탐구',
      desc: '미래 직업이 하는 일과 필요한 역량 알아보기',
      badge: '+20 XP',
      color: 'bg-rose-50 border-rose-200 text-rose-700',
      icon: <Compass className="w-6 h-6 text-rose-600" />,
    },
  ];

  return (
    <div className="space-y-6">
      {/* 1. 상단 히어로: 오늘의 쏙독 루틴 & 게이지 */}
      <section className="rounded-3xl bg-gradient-to-br from-emerald-600 via-emerald-500 to-teal-500 text-white p-6 sm:p-8 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-bold backdrop-blur-xs">
              <Flame className="w-4 h-4 text-amber-300 fill-amber-300" />
              <span>{student.streakDays}일 연속 아침 쏙독 중!</span>
              <span>·</span>
              <span>Lv.{level} ({student.totalXp} XP)</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">
              {student.avatarEmoji} {student.name} 학생, 오늘도 5분 쏙독 시작할까요?
            </h1>
            <p className="text-emerald-50 text-sm sm:text-base leading-relaxed">
              하루 5~10분, 짧은 교양 글과 퀴즈·토론을 통해 문해력과 배경지식을 차곡차곡 쌓아 보세요.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-3">
              <button
                onClick={() => onNavigate('reading')}
                className="btn-3d inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-900 font-extrabold text-sm sm:text-base shadow-[0_4px_0_#d97706] cursor-pointer"
              >
                <Play className="w-5 h-5 fill-slate-900" />
                <span>오늘의 쏙독 미션 시작</span>
              </button>
              <button
                onClick={() => onNavigate('crossword')}
                className="inline-flex items-center gap-1.5 px-4 py-3.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-bold text-sm cursor-pointer"
              >
                <Grid3X3 className="w-4 h-4" />
                <span>십자말풀이 바로가기</span>
              </button>
            </div>
          </div>

          {/* 오늘의 목표 달성 카드 */}
          <div className="bg-white/95 text-slate-800 rounded-2xl p-5 min-w-[250px] shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-emerald-700 uppercase">오늘의 목표 XP</span>
              <span className="text-sm font-extrabold text-slate-900">
                {student.todayXp} / {student.dailyGoalXp} XP
              </span>
            </div>
            <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                style={{ width: `${dailyPercent}%` }}
              />
            </div>
            <p className="text-xs text-slate-600 font-medium">
              {dailyPercent >= 100
                ? '🎉 오늘의 목표를 달성했어요! 연속 학습일이 이어집니다.'
                : `목표까지 ${Math.max(0, student.dailyGoalXp - student.todayXp)} XP 남았어요!`}
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {student.badges.slice(0, 3).map((badge) => (
                <span
                  key={badge}
                  className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-200"
                >
                  <Award className="w-3 h-3" />
                  {badge}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. 수준 및 관심 주제 선택 + AI 맞춤 추천 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 수준 & 관심 주제 */}
        <section className="lg:col-span-5 bg-white rounded-3xl p-5 border border-[#e7e2d3] space-y-4">
          <h2 className="font-extrabold text-base text-slate-900">내 학습 수준 & 관심 주제</h2>

          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-500">읽기 난이도 선택</p>
            <div className="grid grid-cols-3 gap-2">
              {ALL_LEVELS.map((lv) => {
                const active = student.grade === lv;
                return (
                  <button
                    key={lv}
                    onClick={() => onChangeDifficulty(lv)}
                    className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      active
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {lv}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-500">관심 주제 (복수 선택)</p>
            <div className="flex flex-wrap gap-2">
              {ALL_TOPICS.map((topic) => {
                const active = student.interests.includes(topic);
                return (
                  <button
                    key={topic}
                    onClick={() => onToggleInterest(topic)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      active
                        ? 'bg-amber-100 text-amber-800 border-amber-300'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {active ? '✓ ' : ''}
                    {topic}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* AI 맞춤형 로드맵 추천 카드 */}
        <section className="lg:col-span-7 bg-white rounded-3xl p-5 border border-[#e7e2d3] flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-extrabold text-base text-slate-900">
                    {recommendation?.headline || 'AI 맞춤 학습 추천'}
                  </h2>
                  <span className="text-[11px] font-semibold text-slate-400">
                    {recommendation?.source === 'openai'
                      ? 'OpenAI 실시간 분석 기반'
                      : '학습 이력 스마트 분석 기반'}
                  </span>
                </div>
              </div>
              <button
                onClick={onRefreshRecommendation}
                disabled={loadingRec}
                className="text-xs font-bold px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 cursor-pointer disabled:opacity-50"
              >
                {loadingRec ? '분석 중...' : '새로 추천받기'}
              </button>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed pt-1">
              {recommendation?.summary || '학습 기록을 분석해 오늘의 추천 코스를 준비하고 있습니다.'}
            </p>
          </div>

          {recommendation && (
            <div className="p-3.5 rounded-2xl bg-[#faf8f2] border border-[#e7e2d3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold text-emerald-700">
                  추천 코스 · {recommendation.recommendedCategory} ({recommendation.recommendedDifficulty})
                </p>
                <p className="text-sm font-bold text-slate-900">{recommendation.nextStepTitle}</p>
                <p className="text-xs text-slate-500 mt-0.5">{recommendation.nextStepReason}</p>
              </div>
              <button
                onClick={() => onNavigate('reading')}
                className="shrink-0 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
              >
                추천 지문 보기
              </button>
            </div>
          )}
        </section>
      </div>

      {/* 3. 주요 코너 진입 카드 */}
      <section className="space-y-3">
        <h2 className="font-extrabold text-lg text-slate-900">쏙독 학습 코너</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {corners.map((c) => (
            <button
              key={c.tab}
              onClick={() => onNavigate(c.tab)}
              className="text-left bg-white hover:border-emerald-400 border border-[#e7e2d3] rounded-3xl p-4 transition-all hover:-translate-y-0.5 hover:shadow-sm flex flex-col justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div className={`w-11 h-11 rounded-2xl border flex items-center justify-center ${c.color}`}>
                  {c.icon}
                </div>
                <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700">
                  {c.badge}
                </span>
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-slate-900">{c.title}</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{c.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. 학생 누적 학습 현황 요약 */}
      <section className="bg-white rounded-3xl p-5 border border-[#e7e2d3] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-600" />
            <h2 className="font-extrabold text-base text-slate-900">
              {student.name} 학생의 누적 학습 리포트
            </h2>
          </div>
          <div className="flex items-center gap-3 text-xs font-bold">
            <span className="px-3 py-1 rounded-xl bg-slate-100 text-slate-700">
              완료 활동 {student.completedIds.length}개
            </span>
            <span className="px-3 py-1 rounded-xl bg-emerald-50 text-emerald-700">
              평균 퀴즈 정답률 {avgAccuracy !== null ? `${avgAccuracy}%` : '기록 대기'}
            </span>
          </div>
        </div>

        {logs.length === 0 ? (
          <div className="text-center py-6 text-sm text-slate-500 bg-[#faf8f2] rounded-2xl">
            아직 기록된 학습 로그가 없어요. 오늘의 쏙독 미션을 시작하면 이곳에 학습 이력이 차곡차곡 쌓입니다!
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {logs.slice(0, 5).map((log) => (
              <div key={log.id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="shrink-0 text-[11px] font-bold px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600">
                    {ACTIVITY_LABELS[log.activityType] || log.activityType}
                  </span>
                  <span className="font-semibold text-slate-800 truncate">{log.targetTitle}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0 text-xs font-bold">
                  {typeof log.score === 'number' && (
                    <span className="text-sky-600">정답률 {log.score}%</span>
                  )}
                  <span className="text-emerald-600">+{log.xpEarned} XP</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
