import React, { useState } from 'react';
import { Send, ThumbsDown, ThumbsUp } from 'lucide-react';
import type { DebateComment, DebateTopic, StudentProfile } from '../types/ssokdok';
import type { DebateVoteCounts } from '../services/firebaseService';

interface DebateViewProps {
  topics: DebateTopic[];
  votes: DebateVoteCounts;
  userVotes: Record<string, '찬성' | '반대'>;
  comments: DebateComment[];
  student: StudentProfile;
  onVote: (topicId: string, stance: '찬성' | '반대') => Promise<void>;
  onAddComment: (topicId: string, stance: '찬성' | '반대', content: string) => Promise<void>;
}

export const DebateView: React.FC<DebateViewProps> = ({
  topics,
  votes,
  userVotes,
  comments,
  student,
  onVote,
  onAddComment,
}) => {
  const [selectedTopicId, setSelectedTopicId] = useState(topics[0]?.id ?? '');
  const [stanceInput, setStanceInput] = useState<'찬성' | '반대'>('찬성');
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const currentTopic = topics.find((t) => t.id === selectedTopicId) || topics[0];
  if (!currentTopic) return null;

  const topicVotes = votes[currentTopic.id] || {
    pro: currentTopic.initialProCount,
    con: currentTopic.initialConCount,
  };
  const totalVotes = Math.max(1, topicVotes.pro + topicVotes.con);
  const proPercent = Math.round((topicVotes.pro / totalVotes) * 100);
  const conPercent = 100 - proPercent;
  const myVote = userVotes[currentTopic.id];
  const topicComments = comments.filter((c) => c.topicId === currentTopic.id);

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setSubmitting(true);
    await onAddComment(currentTopic.id, stanceInput, commentText.trim());
    setCommentText('');
    setSubmitting(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* 주제 고르기 버튼 */}
      <div className="bg-white rounded-[28px] p-4 sm:p-5 border-2 border-[#e7e2d3] space-y-3">
        <h1 className="text-lg sm:text-xl font-black text-slate-900">🗣️ 내 생각은 찬성? 반대?</h1>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {topics.map((t) => {
            const active = t.id === currentTopic.id;
            return (
              <button
                key={t.id}
                onClick={() => setSelectedTopicId(t.id)}
                className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-amber-50 border-amber-400'
                    : 'bg-[#faf8f2] border-transparent hover:border-slate-200'
                }`}
              >
                <span className="text-xl">{t.emoji}</span>
                <p className="text-xs font-black text-slate-800 mt-1 line-clamp-2">{t.title}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 토론 본문 & 큼직한 투표 카드 */}
      <section className="bg-white rounded-[32px] p-6 sm:p-8 border-2 border-[#e7e2d3] space-y-6">
        <div className="space-y-2">
          <span className="px-3 py-1 rounded-xl bg-amber-100 text-amber-900 text-xs font-extrabold">
            {currentTopic.emoji} {currentTopic.category}
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug pt-1">
            {currentTopic.title}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-medium">
            {currentTopic.background}
          </p>
        </div>

        {/* 양쪽 생각 비교 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-200 space-y-2">
            <p className="text-sm font-black text-emerald-800">👍 찬성하는 친구들의 이유</p>
            <ul className="text-xs sm:text-sm text-slate-700 space-y-1.5 list-disc pl-4 font-medium">
              {currentTopic.proPoints.map((pt, i) => (
                <li key={i}>{pt}</li>
              ))}
            </ul>
          </div>
          <div className="p-4 rounded-2xl bg-rose-50 border-2 border-rose-200 space-y-2">
            <p className="text-sm font-black text-rose-800">👎 반대하는 친구들의 이유</p>
            <ul className="text-xs sm:text-sm text-slate-700 space-y-1.5 list-disc pl-4 font-medium">
              {currentTopic.conPoints.map((pt, i) => (
                <li key={i}>{pt}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* 큰 투표 버튼 & 줄다리기 막대 */}
        <div className="space-y-3 pt-1">
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => {
                setStanceInput('찬성');
                void onVote(currentTopic.id, '찬성');
              }}
              className={`btn-3d py-4 rounded-2xl font-black text-base flex items-center justify-center gap-2 border-2 cursor-pointer ${
                myVote === '찬성'
                  ? 'bg-emerald-500 text-white border-emerald-600 shadow-[0_4px_0_#15803d]'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
              }`}
            >
              <ThumbsUp className="w-5 h-5" />
              <span>찬성해요!</span>
            </button>

            <button
              onClick={() => {
                setStanceInput('반대');
                void onVote(currentTopic.id, '반대');
              }}
              className={`btn-3d py-4 rounded-2xl font-black text-base flex items-center justify-center gap-2 border-2 cursor-pointer ${
                myVote === '반대'
                  ? 'bg-rose-500 text-white border-rose-600 shadow-[0_4px_0_#be123c]'
                  : 'bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100'
              }`}
            >
              <ThumbsDown className="w-5 h-5" />
              <span>반대해요!</span>
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-black">
              <span className="text-emerald-700">찬성 {proPercent}% ({topicVotes.pro}명)</span>
              <span className="text-rose-700">반대 {conPercent}% ({topicVotes.con}명)</span>
            </div>
            <div className="w-full h-5 rounded-full bg-rose-300 overflow-hidden flex">
              <div
                className="bg-emerald-500 h-full transition-all duration-500"
                style={{ width: `${proPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* 한 줄 내 생각 쓰기 (+15 XP) */}
        <form
          onSubmit={handleSubmitComment}
          className="p-4 rounded-2xl bg-[#faf8f2] border-2 border-[#e7e2d3] space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-slate-700">
              {student.avatarEmoji} {student.name}의 한 줄 생각 남기기 (+15 XP)
            </span>
            <div className="flex gap-1.5">
              {(['찬성', '반대'] as const).map((s) => (
                <button
                  type="button"
                  key={s}
                  onClick={() => setStanceInput(s)}
                  className={`text-xs font-extrabold px-3 py-1 rounded-xl cursor-pointer ${
                    stanceInput === s
                      ? s === '찬성'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-rose-600 text-white'
                      : 'bg-white text-slate-500 border border-slate-200'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="내 생각과 이유를 편하게 적어 보세요!"
              className="flex-1 text-sm font-semibold px-4 py-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-amber-400"
            />
            <button
              type="submit"
              disabled={!commentText.trim() || submitting}
              className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:bg-slate-300 text-white font-black text-xs flex items-center gap-1 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>올리기</span>
            </button>
          </div>
        </form>

        {/* 또래 친구들 생각 목록 */}
        <div className="space-y-2.5">
          <p className="text-sm font-black text-slate-800">💬 또래 친구들의 생각 ({topicComments.length})</p>
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {topicComments.map((cmt) => (
              <div
                key={cmt.id}
                className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1"
              >
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-black px-2 py-0.5 rounded-lg ${
                        cmt.stance === '찬성'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {cmt.stance}
                    </span>
                    <span className="font-extrabold text-slate-800">{cmt.authorName}</span>
                  </div>
                  <span className="text-slate-400">{cmt.createdAt}</span>
                </div>
                <p className="text-sm text-slate-700 font-medium">{cmt.content}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
