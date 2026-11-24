import React, { useState } from 'react';
import { MessageSquare, Send, ThumbsDown, ThumbsUp } from 'lucide-react';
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
  const topicVotes = votes[currentTopic?.id] || {
    pro: currentTopic?.initialProCount || 0,
    con: currentTopic?.initialConCount || 0,
  };
  const totalVotes = Math.max(1, topicVotes.pro + topicVotes.con);
  const proPercent = Math.round((topicVotes.pro / totalVotes) * 100);
  const conPercent = 100 - proPercent;
  const myVote = userVotes[currentTopic?.id];

  const topicComments = comments.filter((c) => c.topicId === currentTopic?.id);

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !currentTopic) return;
    setSubmitting(true);
    await onAddComment(currentTopic.id, stanceInput, commentText.trim());
    setCommentText('');
    setSubmitting(false);
  };

  return (
    <div className="space-y-6">
      {/* 주제 선택 */}
      <div className="bg-white rounded-3xl p-5 border border-[#e7e2d3] space-y-3">
        <h1 className="text-xl font-extrabold text-slate-900">생각을 나누는 시사 토론 거리</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {topics.map((t) => (
            <button
              key={t.id}
              onClick={() => setSelectedTopicId(t.id)}
              className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                currentTopic?.id === t.id
                  ? 'bg-amber-50 border-amber-400 shadow-xs'
                  : 'bg-[#faf8f2] border-[#e7e2d3] hover:bg-white'
              }`}
            >
              <span className="text-[11px] font-extrabold text-amber-700">{t.category}</span>
              <p className="text-xs sm:text-sm font-bold text-slate-900 mt-1 line-clamp-2">{t.title}</p>
            </button>
          ))}
        </div>
      </div>

      {currentTopic && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* 왼쪽: 주제 배경 + 찬반 투표 */}
          <section className="lg:col-span-6 bg-white rounded-3xl p-6 border border-[#e7e2d3] space-y-5">
            <div className="space-y-2">
              <span className="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-amber-100 text-amber-800">
                {currentTopic.category}
              </span>
              <h2 className="text-xl font-extrabold text-slate-900 leading-snug">
                {currentTopic.title}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">{currentTopic.background}</p>
            </div>

            {/* 찬성 / 반대 근거 비교 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1.5">
                <p className="text-xs font-extrabold text-emerald-800">찬성 측 의견</p>
                <ul className="text-xs text-slate-700 space-y-1 list-disc pl-4">
                  {currentTopic.proPoints.map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              </div>
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 space-y-1.5">
                <p className="text-xs font-extrabold text-rose-800">반대 측 의견</p>
                <ul className="text-xs text-slate-700 space-y-1 list-disc pl-4">
                  {currentTopic.conPoints.map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 실시간 투표 현황 바 */}
            <div className="space-y-2.5 pt-2">
              <div className="flex justify-between text-xs font-extrabold">
                <span className="text-emerald-700">찬성 {proPercent}% ({topicVotes.pro}표)</span>
                <span className="text-rose-700">반대 {conPercent}% ({topicVotes.con}표)</span>
              </div>
              <div className="w-full h-4 rounded-full bg-rose-200 overflow-hidden flex">
                <div
                  className="bg-emerald-500 h-full transition-all duration-500"
                  style={{ width: `${proPercent}%` }}
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  onClick={() => onVote(currentTopic.id, '찬성')}
                  className={`flex items-center justify-center gap-2 py-3 rounded-2xl font-extrabold text-sm border cursor-pointer transition-all ${
                    myVote === '찬성'
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                  }`}
                >
                  <ThumbsUp className="w-4 h-4" />
                  <span>찬성하기</span>
                </button>
                <button
                  onClick={() => onVote(currentTopic.id, '반대')}
                  className={`flex items-center justify-center gap-2 py-3 rounded-2xl font-extrabold text-sm border cursor-pointer transition-all ${
                    myVote === '반대'
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
                  }`}
                >
                  <ThumbsDown className="w-4 h-4" />
                  <span>반대하기</span>
                </button>
              </div>
            </div>
          </section>

          {/* 오른쪽: 학생 의견 작성 및 목록 */}
          <section className="lg:col-span-6 bg-white rounded-3xl p-6 border border-[#e7e2d3] flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-amber-600" />
                  <h3 className="font-extrabold text-base text-slate-900">
                    친구들의 생각 ({topicComments.length})
                  </h3>
                </div>
                <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg">
                  의견 작성 시 +15 XP
                </span>
              </div>

              <form onSubmit={handleSubmitComment} className="space-y-2.5 p-3.5 rounded-2xl bg-[#faf8f2] border border-[#e7e2d3]">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-600">
                    {student.avatarEmoji} {student.name}의 입장:
                  </span>
                  {(['찬성', '반대'] as const).map((s) => (
                    <button
                      type="button"
                      key={s}
                      onClick={() => setStanceInput(s)}
                      className={`text-xs font-bold px-3 py-1 rounded-lg cursor-pointer ${
                        stanceInput === s
                          ? s === '찬성'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-rose-600 text-white'
                          : 'bg-white text-slate-600 border border-slate-200'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="왜 그렇게 생각하나요? 이유를 한 줄로 적어 보세요."
                    className="flex-1 text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                  <button
                    type="submit"
                    disabled={!commentText.trim() || submitting}
                    className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:bg-slate-300 text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>등록</span>
                  </button>
                </div>
              </form>

              <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                {topicComments.map((cmt) => (
                  <div
                    key={cmt.id}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-extrabold px-2 py-0.5 rounded-md ${
                            cmt.stance === '찬성'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {cmt.stance}
                        </span>
                        <span className="font-bold text-slate-800">{cmt.authorName}</span>
                      </div>
                      <span className="text-slate-400">{cmt.createdAt}</span>
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">{cmt.content}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
