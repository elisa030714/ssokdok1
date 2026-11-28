import type { DebateComment, StudentProfile } from '../types/ssokdok';
import {
  BUKDODUM_CAREERS,
  BUKDODUM_CITATION_TEXT,
  BUKDODUM_CROSSWORDS,
  BUKDODUM_DEBATES,
  BUKDODUM_META,
  BUKDODUM_PASSAGES,
  BUKDODUM_TRIVIA,
} from './bukdodumData';

export {
  BUKDODUM_CAREERS,
  BUKDODUM_CITATION_TEXT,
  BUKDODUM_CROSSWORDS,
  BUKDODUM_DEBATES,
  BUKDODUM_META,
  BUKDODUM_PASSAGES,
  BUKDODUM_TRIVIA,
};

// 오늘 날짜 YYYY-MM-DD 반환 헬퍼
export function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// 초등학생 동기 부여를 위한 레벨 & 칭호 시스템 (총 6레벨)
export const LEVEL_TITLES = [
  { level: 1, minXp: 0, title: '새싹 독서가', emoji: '🌱' },
  { level: 2, minXp: 100, title: '호기심 탐험가', emoji: '🔍' },
  { level: 3, minXp: 200, title: '어휘 마법사', emoji: '✨' },
  { level: 4, minXp: 300, title: '교양 척척박사', emoji: '🎓' },
  { level: 5, minXp: 400, title: '생각 대장장이', emoji: '🏆' },
  { level: 6, minXp: 500, title: '전설의 쏙독왕', emoji: '👑' },
];

export function getLevelInfo(totalXp: number) {
  const level = Math.min(LEVEL_TITLES.length, Math.floor(totalXp / 100) + 1);
  const idx = Math.min(LEVEL_TITLES.length - 1, level - 1);
  const currentLevelXp = level >= LEVEL_TITLES.length ? 100 : totalXp % 100;
  return {
    level,
    maxLevel: LEVEL_TITLES.length,
    title: LEVEL_TITLES[idx].title,
    emoji: LEVEL_TITLES[idx].emoji,
    currentLevelXp,
    nextLevelXp: 100,
    progressPercent: currentLevelXp,
  };
}

// 기본 샘플 학생 프로필 목록
export const SAMPLE_STUDENTS: StudentProfile[] = [
  {
    id: 'student-minjun',
    name: '김민준',
    grade: '5학년(표준)',
    avatarEmoji: '🦊',
    interests: ['문학·인문', '환경·경제'],
    totalXp: 340,
    todayXp: 0,
    dailyGoalXp: 50,
    streakDays: 4,
    lastActiveDate: getTodayDateString(),
    completedIds: [],
    badges: ['첫 쏙독 완료', '3일 연속 학습'],
  },
  {
    id: 'student-seoyeon',
    name: '이서연',
    grade: '6학년(심화)',
    avatarEmoji: '🦉',
    interests: ['사회·시사', '예술·문화'],
    totalXp: 520,
    todayXp: 30,
    dailyGoalXp: 60,
    streakDays: 7,
    lastActiveDate: getTodayDateString(),
    completedIds: ['bukdodum-concept-01-s1'],
    badges: ['첫 쏙독 완료', '7일 연속 학습', '어휘 탐험가'],
  },
  {
    id: 'student-jiho',
    name: '박지호',
    grade: '4학년(기초)',
    avatarEmoji: '🐼',
    interests: ['환경·경제', '과학·기술'],
    totalXp: 150,
    todayXp: 0,
    dailyGoalXp: 40,
    streakDays: 2,
    lastActiveDate: getTodayDateString(),
    completedIds: [],
    badges: ['첫 쏙독 완료'],
  },
];

// 앱 전역에서 사용하는 북돋움 기반 데이터 별칭 export
export const SAMPLE_PASSAGES = BUKDODUM_PASSAGES;
export const SAMPLE_TRIVIA = BUKDODUM_TRIVIA;
export const SAMPLE_DEBATES = BUKDODUM_DEBATES;
export const SAMPLE_CAREERS = BUKDODUM_CAREERS;
export const SAMPLE_CROSSWORDS = BUKDODUM_CROSSWORDS;

export const INITIAL_DEBATE_COMMENTS: DebateComment[] = [
  {
    id: 'cmt-bk-1',
    topicId: 'bk-debate-happy',
    authorName: '이서연(6학년)',
    stance: '찬성',
    content: '비 오는 날 현장체험학습이 취소되어 속상했지만, 교실에서 보드게임을 하며 좋은 점을 찾았더니 정말 즐거웠어요!',
    createdAt: '2026-11-25 08:45',
  },
  {
    id: 'cmt-bk-2',
    topicId: 'bk-debate-eco',
    authorName: '김민준(5학년)',
    stance: '반대',
    content: '보르네오 섬 이야기처럼 살충제를 마구 뿌리면 잠자리 같은 천적까지 사라져서 도시 생태계가 위험해질 것 같아요.',
    createdAt: '2026-11-25 09:05',
  },
  {
    id: 'cmt-bk-3',
    topicId: 'bk-debate-free',
    authorName: '박지호(5학년)',
    stance: '반대',
    content: '다수결로 정했더라도 우유를 안 마시는 소수 친구의 입장을 배려해서 청소나 다른 역할을 맡게 해 주면 좋겠어요.',
    createdAt: '2026-11-24 15:20',
  },
];
