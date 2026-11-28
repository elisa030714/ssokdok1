import React, { useState } from 'react';
import { Award, CheckCircle2, Flame, Lock, Sparkles, Star } from 'lucide-react';
import type {
  DifficultyLevel,
  LearningLog,
  StudentProfile,
  TopicCategory,
} from '../types/ssokdok';
import { getLevelInfo, LEVEL_TITLES } from '../data/sampleData';

interface MyPageViewProps {
  student: StudentProfile;
  logs: LearningLog[];
  readCategories: TopicCategory[];
  onChangeAvatar: (emoji: string) => Promise<void>;
  onChangeName: (name: string) => Promise<void>;
  onChangeDifficulty: (level: DifficultyLevel) => Promise<void>;
  onToggleInterest: (category: TopicCategory) => Promise<void>;
  onOpenFinishSummary: () => void;
}

const AVATAR_CHOICES = ['🦊', '🦉', '🐼', '🐶', '🐰', '🐯', '🦁', '🐨', '🐸', '🦄'];
const ALL_LEVELS: DifficultyLevel[] = ['4학년(기초)', '5학년(표준)', '6학년(심화)'];
const ALL_TOPICS: { name: TopicCategory; emoji: string; desc: string }[] = [
  { name: '문학·인문', emoji: '📚', desc: '동화·수필·행복과 관계' },
  { name: '사회·시사', emoji: '📰', desc: '뉴스·민주주의·자유와 책임' },
  { name: '과학·기술', emoji: '🔬', desc: '자연 원리·미래 기술' },
  { name: '예술·문화', emoji: '🎨', desc: '미술·건축·아름다움' },
  { name: '환경·경제', emoji: '🌱', desc: '생태계·기후·합리적 선택' },
];

export const MyPageView: React.FC<MyPageViewProps> = ({
  student,
  logs,
  readCategories,
  onChangeAvatar,
  onChangeName,
  onChangeDifficulty,
  onToggleInterest,
  onOpenFinishSummary,
}) => {
  const [nameInput, setNameInput] = useState(student.name);
  const [savedMsg, setSavedMsg] = useState(false);
  const [profileTab, setProfileTab] = useState<'summary' | 'levels'>('summary');

  const levelInfo = getLevelInfo(student.totalXp);
  const remainToNext =
    levelInfo.level >= levelInfo.maxLevel ? 0 : 100 - levelInfo.currentLevelXp;
  const readSet = new Set(readCategories);

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    await onChangeName(nameInput.trim());
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 1800);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* 1. 내 프로필 & 레벨 · 경험치 · 연속 공부일수 요약 카드 */}
      <section className="bg-white rounded-[32px] p-6 sm:p-8 border-2 border-[#e7e2d3] space-y-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-3xl bg-emerald-50 border-2 border-emerald-200 flex items-center justify-center text-5xl shrink-0">
              {student.photoURL ? (
                <img
                  src={student.photoURL}
                  alt={student.name}
                  className="w-full h-full rounded-3xl object-cover"
                />
              ) : (
                student.avatarEmoji
              )}
            </div>
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">
                <span>
                  {levelInfo.emoji} Lv.{levelInfo.level} {levelInfo.title}
                </span>
              </div>
              <h1 className="text-2xl font-black text-slate-900">{student.name}의 마이페이지</h1>
              <p className="text-xs font-semibold text-slate-500">
                {student.email ? `${student.email} · ` : ''}
                {student.grade}
              </p>
            </div>
          </div>

          <button
            onClick={onOpenFinishSummary}
            className="px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold cursor-pointer shrink-0"
          >
            오늘 학습 요약 보기
          </button>
        </div>

        {/* 내 요약 vs 전체 레벨 도감 탭 */}
        <div className="flex gap-2 bg-[#f5f2e9] p-1 rounded-2xl w-fit">
          <button
            type="button"
            onClick={() => setProfileTab('summary')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
              profileTab === 'summary'
                ? 'bg-white text-emerald-700 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            내 레벨 & 경험치
          </button>
          <button
            type="button"
            onClick={() => setProfileTab('levels')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
              profileTab === 'levels'
                ? 'bg-white text-emerald-700 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            🏆 전체 레벨 도감 (총 {levelInfo.maxLevel}레벨)
          </button>
        </div>

        {profileTab === 'summary' ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-200 space-y-1.5">
              <p className="text-xs font-extrabold text-emerald-800">내 레벨 & 경험치</p>
              <p className="text-2xl font-black text-emerald-700">
                Lv.{levelInfo.level}{' '}
                <span className="text-sm font-bold text-slate-600">({student.totalXp} XP)</span>
              </p>
              <div className="w-full h-2.5 bg-emerald-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: `${levelInfo.progressPercent}%` }}
                />
              </div>
              <p className="text-[11px] font-bold text-emerald-800">
                {levelInfo.level >= levelInfo.maxLevel
                  ? '👑 최고 레벨에 도달했어요!'
                  : `다음 레벨까지 ${remainToNext} XP 남았어요!`}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-orange-50 border-2 border-orange-200 flex flex-col justify-center space-y-1">
              <p className="text-xs font-extrabold text-orange-700 flex items-center gap-1">
                <Flame className="w-4 h-4 fill-orange-500 text-orange-500" />
                <span>연속 공부 일수</span>
              </p>
              <p className="text-3xl font-black text-orange-600">{student.streakDays}일 연속</p>
              <p className="text-[11px] font-bold text-orange-800/80">
                매일 5분씩 불꽃을 이어가요!
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-200 flex flex-col justify-center space-y-1">
              <p className="text-xs font-extrabold text-amber-800 flex items-center gap-1">
                <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                <span>오늘 획득한 XP</span>
              </p>
              <p className="text-3xl font-black text-amber-800">
                +{student.todayXp} <span className="text-sm font-bold">/ {student.dailyGoalXp} XP</span>
              </p>
              <p className="text-[11px] font-bold text-amber-900/80">
                완료한 활동 총 {student.completedIds.length}개
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs font-bold text-slate-500">
              총 <strong>{levelInfo.maxLevel}레벨</strong>까지 있어요! 내가 도달한 레벨 이름만 공개되고, 아직 잠긴 레벨의 이름은 비밀이에요.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {LEVEL_TITLES.map((lv) => {
                const isUnlocked = lv.level <= levelInfo.level;
                const isCurrent = lv.level === levelInfo.level;
                return (
                  <div
                    key={lv.level}
                    className={`p-4 rounded-2xl border-2 flex items-center justify-between gap-3 ${
                      isCurrent
                        ? 'bg-emerald-50 border-emerald-500'
                        : isUnlocked
                        ? 'bg-[#faf8f2] border-emerald-200'
                        : 'bg-slate-50 border-dashed border-slate-200 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-xl">
                        {isUnlocked ? lv.emoji : <Lock className="w-4 h-4 text-slate-400" />}
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-900">
                          {isUnlocked ? `Lv.${lv.level} ${lv.title}` : `Lv.${lv.level} ??? (잠김)`}
                        </p>
                        <p className="text-[11px] font-bold text-slate-500">
                          {lv.minXp} XP 이상
                        </p>
                      </div>
                    </div>

                    <span
                      className={`text-[11px] font-black px-2.5 py-1 rounded-lg ${
                        isCurrent
                          ? 'bg-emerald-600 text-white'
                          : isUnlocked
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {isCurrent ? '현재 레벨' : isUnlocked ? '통과 ✓' : '미달성'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* 2. 내 아바타(이모티콘) & 이름 꾸미기 */}
      <section className="bg-white rounded-[28px] p-6 border-2 border-[#e7e2d3] space-y-4">
        <h2 className="text-base sm:text-lg font-black text-slate-900">
          🎭 내 아바타(이모티콘) 고르기
        </h2>
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
          {AVATAR_CHOICES.map((emoji) => {
            const active = student.avatarEmoji === emoji;
            return (
              <button
                key={emoji}
                onClick={() => onChangeAvatar(emoji)}
                className={`h-12 rounded-2xl text-2xl flex items-center justify-center border-2 transition-all cursor-pointer ${
                  active
                    ? 'bg-emerald-100 border-emerald-500 scale-105 shadow-xs'
                    : 'bg-[#faf8f2] border-[#e7e2d3] hover:bg-white'
                }`}
              >
                {emoji}
              </button>
            );
          })}
        </div>

        {!student.isGoogleUser && (
          <form onSubmit={handleSaveName} className="pt-2 flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold text-slate-600">내 별명:</span>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="text-sm font-bold px-3.5 py-2 rounded-xl border border-slate-200 bg-[#faf8f2] focus:bg-white focus:outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer"
            >
              이름 저장
            </button>
            {savedMsg && (
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> 저장되었어요!
              </span>
            )}
          </form>
        )}
      </section>

      {/* 3. 내가 선호하는 분야 & 학년 난이도 선택 */}
      <section className="bg-white rounded-[28px] p-6 border-2 border-[#e7e2d3] space-y-5">
        <div className="space-y-1">
          <h2 className="text-base sm:text-lg font-black text-slate-900">
            💖 내가 선호하는 분야 선택하기
          </h2>
          <p className="text-xs text-slate-500 font-semibold">
            좋아하는 분야를 선택하면 흥미를 유지할 수 있게 추천해 주고, 안 읽어본 분야도 골고루 함께 추천해 드려요!
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {ALL_TOPICS.map((topic) => {
            const active = student.interests.includes(topic.name);
            const stamped = readSet.has(topic.name);
            return (
              <button
                key={topic.name}
                onClick={() => onToggleInterest(topic.name)}
                className={`p-3.5 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-3 cursor-pointer ${
                  active
                    ? 'bg-amber-50 border-amber-400'
                    : 'bg-[#faf8f2] border-[#e7e2d3] hover:bg-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{topic.emoji}</span>
                  <div>
                    <p className="text-sm font-black text-slate-900">{topic.name}</p>
                    <p className="text-[11px] text-slate-500 font-medium">{topic.desc}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span
                    className={`text-[11px] font-black px-2.5 py-0.5 rounded-lg ${
                      active
                        ? 'bg-amber-400 text-slate-900'
                        : 'bg-white text-slate-400 border border-slate-200'
                    }`}
                  >
                    {active ? '선호 ✓' : '선택'}
                  </span>
                  {stamped && (
                    <span className="text-[10px] font-extrabold text-emerald-600">도장 완료 🏅</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div className="space-y-2 pt-2 border-t border-slate-100">
          <p className="text-xs font-extrabold text-slate-600">내 읽기 난이도</p>
          <div className="flex flex-wrap gap-2">
            {ALL_LEVELS.map((lv) => (
              <button
                key={lv}
                onClick={() => onChangeDifficulty(lv)}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                  student.grade === lv
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#faf8f2] border border-[#e7e2d3] text-slate-700 hover:bg-white'
                }`}
              >
                {lv}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 4. 획득 배지 & 최근 학습 기록 */}
      <section className="bg-white rounded-[28px] p-6 border-2 border-[#e7e2d3] space-y-4">
        <h2 className="text-base font-black text-slate-900 flex items-center gap-1.5">
          <Award className="w-5 h-5 text-amber-500" />
          <span>내가 모은 배지 ({student.badges.length}개)</span>
        </h2>
        <div className="flex flex-wrap gap-2">
          {student.badges.map((b) => (
            <span
              key={b}
              className="text-xs font-extrabold px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900"
            >
              🏅 {b}
            </span>
          ))}
        </div>

        {logs.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <p className="text-xs font-extrabold text-slate-600 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>최근 학습 활동 기록 ({logs.length}건)</span>
            </p>
            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              {logs.slice(0, 10).map((l) => (
                <div
                  key={l.id}
                  className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-[#faf8f2]"
                >
                  <span className="font-bold text-slate-700 truncate">
                    [{l.step}] {l.contentTitle}
                  </span>
                  <span className="font-extrabold text-emerald-700 shrink-0 ml-2">
                    {typeof l.score === 'number' && l.totalQuestions > 0
                      ? `정답 ${l.score}% · `
                      : ''}
                    +{l.xpEarned} XP
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

