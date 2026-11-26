import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Flame,
  Search,
  ShieldAlert,
  Star,
  Users,
  XCircle,
} from 'lucide-react';
import type { FirestoreUserRecord, LearningLog, UserRole } from '../types/ssokdok';
import {
  getStorageMode,
  subscribeAllStudentsForTeacher,
  subscribeStudentLogsForTeacher,
} from '../services/firebaseService';
import { getTodayDateString } from '../data/sampleData';

interface TeacherDashboardViewProps {
  currentUserRole: UserRole | null;
  currentUserEmail?: string;
}

const STEP_BADGE_COLORS: Record<string, string> = {
  지문읽기: 'bg-emerald-100 text-emerald-800',
  어휘확인: 'bg-amber-100 text-amber-900',
  어휘퀴즈: 'bg-teal-100 text-teal-800',
  교과상식: 'bg-sky-100 text-sky-800',
  십자말풀이: 'bg-violet-100 text-violet-800',
  토론: 'bg-amber-100 text-amber-800',
  진로탐구: 'bg-rose-100 text-rose-800',
};

function formatDateTime(iso: string): string {
  if (!iso) return '-';
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString('ko-KR', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export const TeacherDashboardView: React.FC<TeacherDashboardViewProps> = ({
  currentUserRole,
  currentUserEmail,
}) => {
  const [students, setStudents] = useState<FirestoreUserRecord[]>([]);
  const [selectedUid, setSelectedUid] = useState<string>('');
  const [selectedLogs, setSelectedLogs] = useState<LearningLog[]>([]);
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'xp' | 'streak' | 'accuracy'>('xp');

  const storageMode = getStorageMode();
  const today = getTodayDateString();

  // 전체 학생(role == 'student') 실시간 구독
  useEffect(() => {
    if (currentUserRole !== 'teacher') return;
    const unsub = subscribeAllStudentsForTeacher((list) => {
      setStudents(list);
      setSelectedUid((prev) => {
        if (prev && list.some((s) => s.uid === prev)) return prev;
        return list[0]?.uid || '';
      });
    });
    return () => unsub();
  }, [currentUserRole]);

  // 선택한 학생의 풀이 로그(learningLogs) 실시간 구독
  useEffect(() => {
    if (currentUserRole !== 'teacher' || !selectedUid) {
      return;
    }
    const unsub = subscribeStudentLogsForTeacher(selectedUid, (logs) => {
      setSelectedLogs(logs);
      setExpandedLogId(logs[0]?.id || null);
    });
    return () => unsub();
  }, [currentUserRole, selectedUid]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = students.filter(
      (s) =>
        !q ||
        (s.displayName || '').toLowerCase().includes(q) ||
        (s.email || '').toLowerCase().includes(q)
    );
    return [...filtered].sort((a, b) => {
      if (sortBy === 'streak') return (b.streak ?? 0) - (a.streak ?? 0);
      if (sortBy === 'accuracy') return (b.averageAccuracy ?? 0) - (a.averageAccuracy ?? 0);
      return (b.xp ?? 0) - (a.xp ?? 0);
    });
  }, [students, searchQuery, sortBy]);

  const visibleLogs = selectedUid ? selectedLogs : [];

  // 이중 방어: 교사 권한이 아닌 경우 접근 차단
  if (currentUserRole !== 'teacher') {
    return (
      <div className="max-w-xl mx-auto bg-white rounded-[28px] p-8 border-2 border-rose-200 text-center space-y-3">
        <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-xl font-black text-slate-900">교사 전용 메뉴입니다</h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          <code>src/lib/firebase.ts</code>의 <code>TEACHER_UIDS</code>에 등록된 교사 UID로 Google 로그인한 계정만 학생 학습 현황 대시보드를 열람할 수 있습니다.
        </p>
      </div>
    );
  }

  const selectedStudent = students.find((s) => s.uid === selectedUid) || null;

  const activeTodayCount = students.filter((s) => s.lastStudiedDate === today).length;
  const avgClassXp =
    students.length > 0
      ? Math.round(students.reduce((acc, s) => acc + (s.xp ?? 0), 0) / students.length)
      : 0;
  const avgClassAccuracy =
    students.length > 0
      ? Math.round(
          students.reduce((acc, s) => acc + (s.averageAccuracy ?? 0), 0) / students.length
        )
      : 0;

  return (
    <div className="space-y-6">
      {/* 상단 교사 헤더 배너 */}
      <section className="bg-slate-900 text-white rounded-[28px] p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-extrabold">
            <span>👩‍🏫 교사 전용 학생 학습 현황 대시보드</span>
            <span>·</span>
            <span>{storageMode === 'firebase' ? 'Firestore 실시간 연동' : '로컬 데모 데이터'}</span>
          </div>
          <h1 className="text-2xl font-black">우리 반 아침 쏙독 학습 리포트</h1>
          <p className="text-xs sm:text-sm text-slate-300">
            인증된 교사 계정: <strong>{currentUserEmail}</strong>
          </p>
        </div>

        {/* 요약 지표 4개 */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="bg-white/10 rounded-2xl px-4 py-3">
            <p className="text-[11px] text-slate-300 font-bold">등록 학생</p>
            <p className="text-xl font-black">{students.length}명</p>
          </div>
          <div className="bg-white/10 rounded-2xl px-4 py-3">
            <p className="text-[11px] text-slate-300 font-bold">오늘 참여</p>
            <p className="text-xl font-black text-emerald-400">{activeTodayCount}명</p>
          </div>
          <div className="bg-white/10 rounded-2xl px-4 py-3">
            <p className="text-[11px] text-slate-300 font-bold">평균 누적 XP</p>
            <p className="text-xl font-black text-amber-300">{avgClassXp} XP</p>
          </div>
          <div className="bg-white/10 rounded-2xl px-4 py-3">
            <p className="text-[11px] text-slate-300 font-bold">평균 정답률</p>
            <p className="text-xl font-black text-sky-300">{avgClassAccuracy}%</p>
          </div>
        </div>
      </section>

      {/* 본문: 좌측 학생 현황 표 + 우측 학생별 상세 풀이/정오답 패널 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 좌측: 전체 학생 목록 표 */}
        <section className="lg:col-span-7 bg-white rounded-[28px] p-5 sm:p-6 border-2 border-[#e7e2d3] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-600" />
              <h2 className="text-lg font-black text-slate-900">
                전체 학생 목록 ({filteredStudents.length}명)
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-48">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="이름·이메일 검색"
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:border-emerald-500"
                />
              </div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'xp' | 'streak' | 'accuracy')}
                className="text-xs font-bold px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50"
              >
                <option value="xp">XP 높은순</option>
                <option value="streak">연속일순</option>
                <option value="accuracy">정답률순</option>
              </select>
            </div>
          </div>

          {filteredStudents.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-[#faf8f2] text-sm text-slate-500 space-y-1">
              <p className="font-bold text-slate-700">아직 등록된 학생 데이터가 없습니다.</p>
              <p className="text-xs">
                학생이 Google 계정으로 로그인해 학습을 시작하면 이곳에 실시간으로 표시됩니다.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-slate-100 text-[11px] font-extrabold text-slate-500">
                    <th className="py-2.5 px-2">학생 정보</th>
                    <th className="py-2.5 px-2 text-center">누적 XP</th>
                    <th className="py-2.5 px-2 text-center">연속일</th>
                    <th className="py-2.5 px-2 text-center">완료 지문/활동</th>
                    <th className="py-2.5 px-2 text-center">평균 정답률</th>
                    <th className="py-2.5 px-2 text-right">최근 학습일</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                  {filteredStudents.map((st) => {
                    const isSelected = st.uid === selectedUid;
                    return (
                      <tr
                        key={st.uid}
                        onClick={() => setSelectedUid(st.uid)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-emerald-50/90 font-bold'
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="py-3 px-2">
                          <div className="flex items-center gap-2.5">
                            {st.photoURL ? (
                              <img
                                src={st.photoURL}
                                alt={st.displayName}
                                className="w-8 h-8 rounded-full object-cover border border-slate-200"
                              />
                            ) : (
                              <span className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-base">
                                {st.avatarEmoji || '🦊'}
                              </span>
                            )}
                            <div className="min-w-0">
                              <p className="font-extrabold text-slate-900 truncate">
                                {st.displayName}
                              </p>
                              <p className="text-[11px] text-slate-400 truncate">
                                {st.email || '이메일 미등록'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-2 text-center font-extrabold text-emerald-700">
                          {st.xp ?? 0} XP
                        </td>
                        <td className="py-3 px-2 text-center">
                          <span className="inline-flex items-center gap-0.5 font-extrabold text-orange-600">
                            <Flame className="w-3.5 h-3.5 fill-orange-500" />
                            {st.streak ?? 0}일
                          </span>
                        </td>
                        <td className="py-3 px-2 text-center font-semibold text-slate-700">
                          {st.completedPassagesCount ?? 0}편 / {st.completedActivitiesCount ?? 0}건
                        </td>
                        <td className="py-3 px-2 text-center">
                          <span className="px-2 py-0.5 rounded-lg bg-sky-50 text-sky-700 font-extrabold text-xs">
                            {st.quizAttemptCount ? `${st.averageAccuracy ?? 0}%` : '-'}
                          </span>
                        </td>
                        <td className="py-3 px-2 text-right text-xs text-slate-500">
                          {st.lastStudiedDate || '-'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* 우측: 선택한 학생의 상세 풀이 이력 및 문항별 정오답 내역 */}
        <section className="lg:col-span-5 bg-white rounded-[28px] p-5 sm:p-6 border-2 border-[#e7e2d3] space-y-4">
          {!selectedStudent ? (
            <div className="p-8 text-center text-sm text-slate-400">
              왼쪽 표에서 학생을 선택하면 문항별 정오답 상세 내역을 확인할 수 있습니다.
            </div>
          ) : (
            <>
              {/* 학생 요약 카드 */}
              <div className="p-4 rounded-2xl bg-[#faf8f2] border border-[#e7e2d3] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    {selectedStudent.photoURL ? (
                      <img
                        src={selectedStudent.photoURL}
                        alt={selectedStudent.displayName}
                        className="w-11 h-11 rounded-full object-cover border border-slate-200"
                      />
                    ) : (
                      <span className="w-11 h-11 rounded-2xl bg-white flex items-center justify-center text-2xl">
                        {selectedStudent.avatarEmoji || '🦊'}
                      </span>
                    )}
                    <div>
                      <h3 className="text-base font-black text-slate-900">
                        {selectedStudent.displayName}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {selectedStudent.email || '로컬 계정'} · {selectedStudent.grade}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-100 text-amber-900 text-xs font-black">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    {selectedStudent.xp ?? 0} XP
                  </span>
                </div>

                {selectedStudent.badges && selectedStudent.badges.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedStudent.badges.map((b) => (
                      <span
                        key={b}
                        className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-lg bg-white border border-slate-200 text-slate-700"
                      >
                        <Award className="w-3 h-3 text-amber-500" />
                        {b}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* 최근 풀이 로그 아코디언 */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-emerald-600" />
                    <span>최근 학습 및 문항별 정오답 ({visibleLogs.length}건)</span>
                  </h4>
                </div>

                {visibleLogs.length === 0 ? (
                  <p className="p-6 text-center text-xs text-slate-500 bg-slate-50 rounded-2xl">
                    아직 저장된 풀이 로그(`learningLogs`)가 없습니다.
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
                    {visibleLogs.map((log) => {
                      const isExpanded = expandedLogId === log.id;
                      const badgeStyle =
                        STEP_BADGE_COLORS[log.step] || 'bg-slate-100 text-slate-700';

                      return (
                        <div
                          key={log.id}
                          className="rounded-2xl border border-slate-200 overflow-hidden bg-white"
                        >
                          <button
                            onClick={() =>
                              setExpandedLogId(isExpanded ? null : log.id)
                            }
                            className="w-full text-left p-3.5 hover:bg-slate-50 flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <div className="min-w-0 space-y-1">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`text-[11px] font-extrabold px-2 py-0.5 rounded-md ${badgeStyle}`}
                                >
                                  {log.step || log.activityType}
                                </span>
                                <span className="text-[11px] text-slate-400">
                                  {formatDateTime(log.createdAt)}
                                </span>
                              </div>
                              <p className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                                {log.contentTitle || log.targetTitle}
                              </p>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {typeof log.score === 'number' && log.totalQuestions > 0 && (
                                <span className="text-xs font-black text-sky-700 bg-sky-50 px-2 py-1 rounded-lg">
                                  {log.score}% ({log.correctCount ?? 0}/{log.totalQuestions})
                                </span>
                              )}
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4 text-slate-400" />
                              ) : (
                                <ChevronDown className="w-4 h-4 text-slate-400" />
                              )}
                            </div>
                          </button>

                          {/* 문항별 선택 및 정오답 상세 내역 */}
                          {isExpanded && (
                            <div className="p-3.5 bg-slate-50 border-t border-slate-200 space-y-2">
                              {!log.answers || log.answers.length === 0 ? (
                                <p className="text-xs text-slate-500">
                                  문항 풀이 없이 완료된 활동입니다. (+{log.xpEarned} XP)
                                </p>
                              ) : (
                                log.answers.map((ans, idx) => (
                                  <div
                                    key={`${ans.questionId}-${idx}`}
                                    className="p-2.5 rounded-xl bg-white border border-slate-200 text-xs space-y-1"
                                  >
                                    <div className="flex items-start justify-between gap-2">
                                      <p className="font-bold text-slate-800">
                                        문항 {idx + 1}. {ans.question}
                                      </p>
                                      {ans.isCorrect ? (
                                        <span className="inline-flex items-center gap-0.5 text-emerald-600 font-extrabold shrink-0">
                                          <CheckCircle2 className="w-3.5 h-3.5" /> 정답
                                        </span>
                                      ) : (
                                        <span className="inline-flex items-center gap-0.5 text-rose-600 font-extrabold shrink-0">
                                          <XCircle className="w-3.5 h-3.5" /> 오답
                                        </span>
                                      )}
                                    </div>
                                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-600">
                                      <span>
                                        학생 답안:{' '}
                                        <strong
                                          className={
                                            ans.isCorrect ? 'text-emerald-700' : 'text-rose-700'
                                          }
                                        >
                                          {ans.selectedAnswer || '(미입력)'}
                                        </strong>
                                      </span>
                                      {!ans.isCorrect && (
                                        <span>
                                          정답: <strong className="text-slate-900">{ans.correctAnswer}</strong>
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                ))
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
};
