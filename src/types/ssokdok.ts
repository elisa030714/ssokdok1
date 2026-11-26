// 쏙독(SSOKDOK) 핵심 데이터 타입 정의 (서울특별시교육청 『북돋움』 초등 5~6학년군 연동)

export type UserRole = 'teacher' | 'student';

export type DifficultyLevel = '4학년(기초)' | '5학년(표준)' | '6학년(심화)';

export type TopicCategory = '사회·시사' | '과학·기술' | '문학·인문' | '예술·문화' | '환경·경제';

export type MainTab =
  | 'home'
  | 'reading'
  | 'trivia'
  | 'debate'
  | 'career'
  | 'crossword'
  | 'mypage'
  | 'teacher';

// 북돋움 원본 메타 및 성취기준 타입
export interface BukdodumStandardItem {
  code: string;
  area: string;
  description: string;
}

export interface BukdodumSubPassage {
  id: string;
  label: string;
  title: string;
  text: string;
  source: string;
}

export interface BukdodumActivity {
  no: number;
  question: string;
  sampleAnswer: string;
}

export interface VocabAnnotation {
  word: string;
  type: '어휘' | '한자어' | '비유';
  hanja?: string;
  hanjaMeaning?: string;
  meaning: string;
  example: string;
}

export type QuizType = 'choice' | 'ox' | 'short';

export interface QuizQuestion {
  id: string;
  type: QuizType;
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

// 앱에서 학습 단위로 사용하는 지문/스테이지 구조 (북돋움 단원·차시·출처 포함)
export interface ReadingPassage {
  id: string;
  unitId: string;
  unitNumber: number;
  unitConcept: string;
  stageNumber: number;
  stageName: string;
  sessions: string;
  keywords: string[];
  learningObjectives: string[];
  standards: BukdodumStandardItem[];
  title: string;
  subtitle: string;
  genre: '신문 기사' | '비문학' | '소설·문학' | '교과 융합';
  category: TopicCategory;
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  xpReward: number;
  paragraphs: string[];
  subPassages: BukdodumSubPassage[];
  bukdodumActivities: BukdodumActivity[];
  sourceOrgTitle: string; // 예: 서울특별시교육청 『북돋움』(초등 5~6학년군)
  primarySource: string; // 대표 원문 출처 요약
  vocabList: VocabAnnotation[];
  quizzes: QuizQuestion[];
  isAIGenerated?: boolean;
}

// 순차 학습 3단계 진행 상태 (1~3단계 모두 완료 시 확장 활동 잠금 해제)
export interface DailyRoutineProgress {
  passageId: string;
  step1ReadDone: boolean; // 1단계: 짧은 글 읽기 완료
  step2VocabDone: boolean; // 2단계: 어휘·맥락/한자어 확인 완료
  step3QuizDone: boolean; // 3단계: 맥락 이해 퀴즈 완료 및 해설 확인
}

export interface TriviaCard {
  id: string;
  unitConcept?: string;
  subject: '사회' | '과학' | '예술' | '융합';
  emoji: string;
  title: string;
  summary: string;
  detail: string;
  funFact: string;
  sourceNote?: string;
  checkQuestion: string;
  checkOptions: string[];
  checkAnswer: string;
  checkExplanation: string;
  xpReward: number;
}

export interface DebateComment {
  id: string;
  topicId: string;
  authorName: string;
  stance: '찬성' | '반대';
  content: string;
  aiFeedback?: string;
  createdAt: string;
}

export interface DebateTopic {
  id: string;
  unitConcept: string;
  emoji: string;
  title: string;
  category: string;
  background: string;
  proPoints: string[];
  conPoints: string[];
  initialProCount: number;
  initialConCount: number;
  sourceNote: string;
}

export interface CareerInterviewQA {
  question: string;
  answer: string;
}

export interface CareerProfile {
  id: string;
  unitConcept: string;
  emoji: string;
  mentorName: string;
  title: string;
  field: string;
  tagline: string;
  description: string;
  dailyTasks: string[];
  keySkills: string[];
  relatedSubjects: string[];
  interview: CareerInterviewQA[];
  recommendedTopic: TopicCategory;
  xpReward: number;
}

export interface CrosswordClue {
  number: number;
  direction: 'across' | 'down';
  row: number;
  col: number;
  answer: string;
  clue: string;
  category: string;
  sourceHint: string;
}

export interface CrosswordPuzzle {
  id: string;
  title: string;
  description: string;
  rows: number;
  cols: number;
  clues: CrosswordClue[];
  xpReward: number;
}

export type ActivityType =
  | 'reading'
  | 'vocab'
  | 'quiz'
  | 'trivia'
  | 'debate'
  | 'career'
  | 'crossword';

export type LearningStepLabel =
  | '지문읽기'
  | '어휘확인'
  | '어휘퀴즈'
  | '교과상식'
  | '십자말풀이'
  | '토론'
  | '진로탐구';

export interface QuestionAnswerDetail {
  questionId: string;
  question: string;
  selectedAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
}

export interface LearningLog {
  id: string;
  studentId: string;
  studentUid: string;
  studentName: string;
  studentEmail: string;
  activityType: ActivityType;
  step: LearningStepLabel;
  targetId: string;
  targetTitle: string;
  contentId: string;
  contentTitle: string;
  category?: string;
  xpEarned: number;
  score?: number;
  correctCount?: number;
  totalCount?: number;
  totalQuestions: number;
  answers: QuestionAnswerDetail[];
  wrongTopics?: string[];
  createdAt: string;
}

export interface FirestoreUserRecord {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  role: UserRole;
  lastLoginAt: string;
  xp: number;
  todayXp: number;
  dailyGoalXp: number;
  streak: number;
  lastStudiedDate: string;
  completedPassagesCount: number;
  completedActivitiesCount: number;
  completedIds: string[];
  completedPassageIds: string[];
  averageAccuracy: number;
  quizAttemptCount: number;
  quizScoreSum: number;
  grade: DifficultyLevel;
  avatarEmoji: string;
  interests: TopicCategory[];
  badges: string[];
}

export interface StudentProfile {
  id: string;
  name: string;
  grade: DifficultyLevel;
  avatarEmoji: string;
  interests: TopicCategory[];
  totalXp: number;
  todayXp: number;
  dailyGoalXp: number;
  streakDays: number;
  lastActiveDate: string;
  completedIds: string[];
  completedPassageIds?: string[];
  completedPassagesCount?: number;
  averageAccuracy?: number;
  quizAttemptCount?: number;
  quizScoreSum?: number;
  badges: string[];
  email?: string;
  photoURL?: string;
  role?: UserRole;
  isGoogleUser?: boolean;
}

export interface AIRecommendation {
  headline: string;
  summary: string;
  nextStepTitle: string;
  nextStepReason: string;
  recommendedCategory: TopicCategory;
  recommendedDifficulty: DifficultyLevel;
  source: 'openai' | 'fallback';
}

export interface RewardCelebration {
  title: string;
  subtitle: string;
  xpEarned: number;
  leveledUpTo?: { level: number; title: string; emoji: string };
  newBadge?: string;
}
