// 쏙독(SSOKDOK) 핵심 데이터 타입 정의

export type DifficultyLevel = '4학년(기초)' | '5학년(표준)' | '6학년(심화)';

export type TopicCategory = '사회·시사' | '과학·기술' | '문학·인문' | '예술·문화' | '환경·경제';

export type MainTab = 'home' | 'reading' | 'trivia' | 'debate' | 'career' | 'crossword';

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
  options?: string[]; // 객관식 보기
  correctAnswer: string; // 객관식은 보기 텍스트, OX는 'O' 또는 'X', 단답형은 핵심 정답
  explanation: string;
}

export interface ReadingPassage {
  id: string;
  title: string;
  subtitle: string;
  genre: '신문 기사' | '비문학' | '소설·문학' | '교과 융합';
  category: TopicCategory;
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  xpReward: number;
  paragraphs: string[];
  vocabList: VocabAnnotation[];
  quizzes: QuizQuestion[];
  isAIGenerated?: boolean;
}

export interface TriviaCard {
  id: string;
  subject: '사회' | '과학' | '예술' | '융합';
  emoji: string;
  title: string;
  summary: string;
  detail: string;
  funFact: string;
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
  createdAt: string;
}

export interface DebateTopic {
  id: string;
  emoji: string;
  title: string;
  category: string;
  background: string;
  proPoints: string[];
  conPoints: string[];
  initialProCount: number;
  initialConCount: number;
}

export interface CareerInterviewQA {
  question: string;
  answer: string;
}

export interface CareerProfile {
  id: string;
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
  sourceHint: string; // 어느 지문/상식에서 배운 단어인지 표시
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

export type ActivityType = 'reading' | 'quiz' | 'trivia' | 'debate' | 'career' | 'crossword';

export interface LearningLog {
  id: string;
  studentId: string;
  activityType: ActivityType;
  targetId: string;
  targetTitle: string;
  category?: string;
  xpEarned: number;
  score?: number; // 0~100 (퀴즈 정답률 등)
  correctCount?: number;
  totalCount?: number;
  wrongTopics?: string[];
  createdAt: string;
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
  lastActiveDate: string; // YYYY-MM-DD
  completedIds: string[];
  badges: string[];
  email?: string;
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
