import type {
  AIRecommendation,
  DifficultyLevel,
  LearningLog,
  ReadingPassage,
  StudentProfile,
  TopicCategory,
} from '../types/ssokdok';

// ========================================================
// OpenAI API 보조 서비스 (Vercel 서버리스 /api/openai 우선 호출 + 자동 로컬 Fallback)
// - 배포 환경에서는 서버리스 함수(/api/openai)가 Vercel 환경변수 OPENAI_API_KEY를 안전하게 사용합니다.
// - API 키가 없거나 호출 실패 시 내장 로컬 데이터로 자동 Fallback 됩니다.
// ========================================================

const LS_OPENAI_KEY = 'ssokdok_openai_key_v1';

export function getSavedOpenAIKey(): string {
  try {
    const localKey = localStorage.getItem(LS_OPENAI_KEY);
    if (localKey && localKey.trim().length > 0) return localKey.trim();
  } catch {
    // ignore
  }
  return '';
}

export function saveLocalOpenAIKey(key: string): void {
  try {
    if (key.trim()) {
      localStorage.setItem(LS_OPENAI_KEY, key.trim());
    } else {
      localStorage.removeItem(LS_OPENAI_KEY);
    }
  } catch {
    // ignore
  }
}

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

// 공통 OpenAI 호출 헬퍼: 1순위 Vercel 서버리스(/api/openai) -> 2순위 로컬 테스트 키 -> 실패 시 null
async function callOpenAIChat(params: {
  messages: ChatMessage[];
  temperature?: number;
  jsonMode?: boolean;
}): Promise<string | null> {
  const payload = {
    messages: params.messages,
    temperature: params.temperature ?? 0.6,
    ...(params.jsonMode ? { response_format: { type: 'json_object' } } : {}),
  };

  // 1. Vercel 서버리스 엔드포인트 (/api/openai -> process.env.OPENAI_API_KEY)
  try {
    const serverRes = await fetch('/api/openai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (serverRes.ok) {
      const data = (await serverRes.json()) as { content?: string };
      if (data?.content) return data.content.trim();
    }
  } catch {
    // 로컬 vite dev 환경 등 /api/openai 미동작 시 아래 단계로 진행
  }

  // 2. 로컬 단독 테스트 시 설정 모달에 임시 입력한 키가 있는 경우에만 보조 호출
  const localTestKey = getSavedOpenAIKey();
  if (!localTestKey) return null;

  try {
    const directRes = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localTestKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        ...payload,
      }),
    });
    if (!directRes.ok) return null;
    const data = (await directRes.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    return data?.choices?.[0]?.message?.content?.trim() || null;
  } catch {
    return null;
  }
}

// 편독 방지 + 흥미 유지를 위한 5대 분야 균형 지문 추천
export interface BalancedRecommendationsResult {
  interestPassage: ReadingPassage | null;
  explorePassage: ReadingPassage | null;
  exploreReason: string;
  interestReason: string;
  readCategories: TopicCategory[];
  unreadCategories: TopicCategory[];
}

const FIVE_TOPICS: TopicCategory[] = [
  '문학·인문',
  '사회·시사',
  '과학·기술',
  '예술·문화',
  '환경·경제',
];

export function getBalancedPassageRecommendations(
  student: StudentProfile,
  logs: LearningLog[],
  passages: ReadingPassage[]
): BalancedRecommendationsResult {
  const readCatSet = new Set<TopicCategory>();

  for (const log of logs) {
    if (log.category && FIVE_TOPICS.includes(log.category as TopicCategory)) {
      readCatSet.add(log.category as TopicCategory);
    }
  }

  for (const pid of student.completedIds) {
    const matched = passages.find((p) => p.id === pid);
    if (matched) readCatSet.add(matched.category);
  }

  const readCategories = FIVE_TOPICS.filter((t) => readCatSet.has(t));
  const unreadCategories = FIVE_TOPICS.filter((t) => !readCatSet.has(t));
  const completedSet = new Set(student.completedIds);

  // 1) 흥미 유지용 추천: 선호 분야 중 '아직 안 푼 글' 최우선 -> 없으면 전체 미완료 글 중 선택 (이미 푼 글 우선 추천 방지)
  const preferredList = student.interests.length > 0 ? student.interests : (['문학·인문'] as TopicCategory[]);
  const interestPassage =
    passages.find((p) => preferredList.includes(p.category) && !completedSet.has(p.id)) ||
    passages.find((p) => !completedSet.has(p.id)) ||
    passages.find((p) => preferredList.includes(p.category)) ||
    passages[0] ||
    null;

  // 2) 편독 탈출용 추천: 안 읽어본 분야의 '아직 안 푼 글' 최우선 -> 다른 미완료 글 -> 완료된 글
  const unreadNonPreferred = unreadCategories.filter((c) => !preferredList.includes(c));
  const nonPreferred = FIVE_TOPICS.filter((c) => !preferredList.includes(c));

  const exploreCategory: TopicCategory | undefined =
    unreadNonPreferred.find((c) => passages.some((p) => p.category === c && !completedSet.has(p.id))) ||
    unreadCategories.find((c) => passages.some((p) => p.category === c && !completedSet.has(p.id))) ||
    nonPreferred.find((c) => passages.some((p) => p.category === c && !completedSet.has(p.id)));

  const explorePassage =
    (exploreCategory &&
      passages.find(
        (p) =>
          p.category === exploreCategory &&
          !completedSet.has(p.id) &&
          p.id !== interestPassage?.id
      )) ||
    passages.find((p) => p.id !== interestPassage?.id && !completedSet.has(p.id)) ||
    passages.find((p) => p.id !== interestPassage?.id) ||
    passages[0] ||
    null;

  const actualExploreCat = explorePassage?.category;
  const isUnreadExplore = actualExploreCat ? !readCatSet.has(actualExploreCat) : false;

  const exploreReason = actualExploreCat
    ? isUnreadExplore
      ? `아직 도장을 못 찍은 '${actualExploreCat}' 분야의 첫 글에 도전해 보세요!`
      : `평소 잘 고르지 않던 '${actualExploreCat}' 분야로 배경지식을 넓혀 봐요!`
    : '다양한 주제의 글을 골고루 읽어 보아요!';

  const interestReason = interestPassage
    ? `내가 좋아하는 '${interestPassage.category}' 분야로 즐겁게 독서 감각을 유지해요!`
    : '관심 있는 주제의 글을 추천해요.';

  return {
    interestPassage,
    explorePassage,
    exploreReason,
    interestReason,
    readCategories,
    unreadCategories,
  };
}

export function buildFallbackRecommendation(
  student: StudentProfile,
  logs: LearningLog[]
): AIRecommendation {
  const quizLogs = logs.filter((l) => typeof l.score === 'number' && l.totalQuestions > 0);
  const avgScore =
    quizLogs.length > 0
      ? Math.round(quizLogs.reduce((acc, l) => acc + (l.score ?? 0), 0) / quizLogs.length)
      : 80;

  const preferredCategory: TopicCategory = student.interests[0] ?? '문학·인문';
  let recommendedDifficulty: DifficultyLevel = student.grade;

  if (avgScore >= 90 && student.grade === '4학년(기초)') {
    recommendedDifficulty = '5학년(표준)';
  } else if (avgScore >= 90 && student.grade === '5학년(표준)') {
    recommendedDifficulty = '6학년(심화)';
  }

  return {
    headline: `${student.name} 학생을 위한 오늘의 『북돋움』 추천 루틴`,
    summary:
      quizLogs.length > 0
        ? `최근 맥락 이해 퀴즈 평균 정답률은 ${avgScore}%예요! 오늘의 5분 기본 루틴(글 읽기 → 어휘·한자어 → 퀴즈)을 마치고 확장 활동을 열어 보세요.`
        : `서울특별시교육청 『북돋움』 단원 지문으로 1~3단계 기본 루틴을 완주하면 십자말풀이와 토론 코너가 활짝 열려요!`,
    nextStepTitle: `${preferredCategory} 단원 1~3단계 기본 루틴 완주하기`,
    nextStepReason:
      avgScore >= 85
        ? '이해력이 탄탄해요! 지문 속 한자어 어원까지 살펴보면 더 깊은 사고력을 기를 수 있어요.'
        : '2단계 어휘·한자어 카드를 꼼꼼히 확인한 뒤 3단계 퀴즈를 풀면 정답률이 쑥 올라갑니다.',
    recommendedCategory: preferredCategory,
    recommendedDifficulty,
    source: 'fallback',
  };
}

export async function fetchAIRecommendation(
  student: StudentProfile,
  logs: LearningLog[]
): Promise<AIRecommendation> {
  try {
    const recentSummary = logs.slice(0, 5).map((l) => ({
      step: l.step,
      title: l.contentTitle,
      score: l.score,
    }));

    const content = await callOpenAIChat({
      temperature: 0.6,
      jsonMode: true,
      messages: [
        {
          role: 'system',
          content: '초등 5~6학년 문해력 학습 코치로서 유효한 JSON으로만 응답하세요.',
        },
        {
          role: 'user',
          content: `학생: ${student.name}(${student.grade}), 관심사: ${student.interests.join(', ')}, 최근기록: ${JSON.stringify(
            recentSummary
          )}.
키(headline, summary, nextStepTitle, nextStepReason, recommendedCategory, recommendedDifficulty)를 포함한 JSON으로 짧은 격려와 다음 학습 가이드를 작성하세요.`,
        },
      ],
    });

    if (!content) return buildFallbackRecommendation(student, logs);
    const parsed = JSON.parse(content);

    return {
      headline: parsed.headline || `${student.name} 학생 맞춤 추천`,
      summary: parsed.summary || buildFallbackRecommendation(student, logs).summary,
      nextStepTitle: parsed.nextStepTitle || '오늘의 북돋움 지문 읽기',
      nextStepReason: parsed.nextStepReason || '단계별로 차근차근 문해력을 키워 보아요.',
      recommendedCategory: parsed.recommendedCategory || student.interests[0] || '문학·인문',
      recommendedDifficulty: parsed.recommendedDifficulty || student.grade,
      source: 'openai',
    };
  } catch {
    return buildFallbackRecommendation(student, logs);
  }
}

// 퀴즈 정오답 및 해설에 대한 AI 보충 피드백 (실패 시 로컬 해설 보완 반환)
export async function fetchQuizExplanationFeedback(params: {
  passageTitle: string;
  question: string;
  selectedAnswer: string;
  correctAnswer: string;
  baseExplanation: string;
}): Promise<string> {
  const fallbackMsg =
    params.selectedAnswer === params.correctAnswer
      ? `정확해요! 지문의 핵심 맥락을 잘 짚어냈어요. (${params.baseExplanation})`
      : `"${params.selectedAnswer}"(으)로 헷갈리기 쉽지만, 본문의 중심 내용을 다시 떠올리면 "${params.correctAnswer}"이(가) 알맞아요. ${params.baseExplanation}`;

  const content = await callOpenAIChat({
    temperature: 0.5,
    messages: [
      {
        role: 'system',
        content:
          '초등 5~6학년 학생에게 퀴즈 해설을 2문장 이내로 다정하고 쉽게 설명해 주는 문해력 선생님입니다.',
      },
      {
        role: 'user',
        content: `지문: ${params.passageTitle}\n문제: ${params.question}\n학생 선택: ${params.selectedAnswer}\n정답: ${params.correctAnswer}\n기본 해설: ${params.baseExplanation}\n위 학생이 왜 맞았거나 틀렸는지 쉽게 보충 설명해 주세요.`,
      },
    ],
  });

  return content || fallbackMsg;
}

// 욕설 및 성의 없는 무의미한 입력 로컬 1차 필터
const PROFANITY_LIST = ['시발', '씨발', '병신', '개새', '존나', '좆', '미친놈', '꺼져', '닥쳐', '바보멍청이'];
const LOW_EFFORT_PATTERNS = [
  '몰라',
  '몰라요',
  '모름',
  '모르겠',
  '아무거나',
  '글쎄',
  '귀찮',
  '패스',
  '없음',
  '없어요',
  '그냥',
  'ㅇㅇ',
  'ㄴㄴ',
  'ㅋㅋ',
  'ㅎㅎ',
  'ㄷㄷ',
];

function checkBasicTextQuality(text: string): {
  ok: boolean;
  reason?: 'profanity' | 'low_effort' | 'too_short';
} {
  const trimmed = text.trim();
  const compact = trimmed.replace(/\s+/g, '');

  if (PROFANITY_LIST.some((bad) => compact.includes(bad))) {
    return { ok: false, reason: 'profanity' };
  }
  if (compact.length < 5) {
    return { ok: false, reason: 'too_short' };
  }
  if (
    LOW_EFFORT_PATTERNS.some((p) => compact === p || compact.startsWith(p)) &&
    compact.length <= 10
  ) {
    return { ok: false, reason: 'low_effort' };
  }
  // 같은 자음/모음이나 글자 반복 체크 (예: 'ㅋㅋㅋㅋㅋ', 'aaaaa')
  if (/^(.)\1{2,}$/.test(compact)) {
    return { ok: false, reason: 'low_effort' };
  }
  return { ok: true };
}

export interface DebateEvaluationResult {
  isValid: boolean;
  feedback: string;
  guidingHint?: string;
}

// 토론 댓글 검증 및 AI 관점 피드백 (성의 없는 글/욕설/무관한 글 차단 + 유도 질문 제공)
export async function evaluateDebateComment(params: {
  topicTitle: string;
  background: string;
  stance: '찬성' | '반대';
  opinion: string;
}): Promise<DebateEvaluationResult> {
  const basic = checkBasicTextQuality(params.opinion);
  const opposite = params.stance === '찬성' ? '반대' : '찬성';

  const defaultRetryGuide = `주제("${params.topicTitle}")에 대해 왜 ${params.stance}하는지 이유를 조금 더 구체적으로 적어 볼까요?`;
  const defaultHint = `생각해 볼 점: 이 선택을 했을 때 우리 학교 친구들이나 주변 환경에는 어떤 좋은 점이나 불편한 점이 생길까요?`;

  if (!basic.ok) {
    return {
      isValid: false,
      feedback:
        basic.reason === 'profanity'
          ? '상대방을 존중하는 고운 말로 내 생각을 다시 적어 볼까요?'
          : '앗, 아직 이유가 조금 부족해요! "몰라요"나 짧은 말 대신 내 생각이 담긴 이유를 한 문장으로 다시 적어 주세요.',
      guidingHint: defaultHint,
    };
  }

  const fallbackSuccess: DebateEvaluationResult = {
    isValid: true,
    feedback: `${params.stance} 입장의 근거를 또렷하게 표현했어요! 한 걸음 더 나아가 "${opposite} 측 친구들은 어떤 점을 걱정할까?"도 함께 떠올려 보면 생각의 깊이가 두 배로 자라납니다.`,
  };

  const content = await callOpenAIChat({
    temperature: 0.4,
    jsonMode: true,
    messages: [
      {
        role: 'system',
        content: `당신은 초등학교 5~6학년 토론 수업 AI 코치입니다.
학생이 적은 토론 댓글을 검사하고 반드시 JSON으로만 답하세요.
판단 기준:
1. 욕설·비속어·장난, "몰라요/모르겠어요/그냥" 등 성의 없는 답변, 또는 토론 주제와 전혀 무관한 내용이면 isValid: false로 판단하세요.
2. 주제와 관련 있고 나름의 이유나 생각이 담겼으면 isValid: true로 판단하세요.
응답 JSON 형식:
{
  "isValid": true 또는 false,
  "feedback": "isValid가 false면 다시 써보라는 다정한 안내(1~2문장), true면 칭찬과 반대 관점 질문(2문장)",
  "guidingHint": "isValid가 false일 때 학생이 생각을 떠올릴 수 있는 구체적인 힌트/유도 질문 1~2문장"
}`,
      },
      {
        role: 'user',
        content: `토론 논제: ${params.topicTitle}\n배경: ${params.background}\n학생 입장: ${params.stance}\n학생 댓글: ${params.opinion}`,
      },
    ],
  });

  if (!content) return fallbackSuccess;

  try {
    const parsed = JSON.parse(content) as {
      isValid?: boolean;
      feedback?: string;
      guidingHint?: string;
    };
    const valid = Boolean(parsed.isValid);
    return {
      isValid: valid,
      feedback: parsed.feedback || (valid ? fallbackSuccess.feedback : defaultRetryGuide),
      guidingHint: valid ? undefined : parsed.guidingHint || defaultHint,
    };
  } catch {
    return fallbackSuccess;
  }
}

export interface CareerInterviewAnswerResult {
  isValid: boolean;
  answer: string;
  guidingHint?: string;
}

// 진로 탐구 학생 추가 질문 검증 및 AI 멘토 답변 생성 (무관한 질문 차단, XP 미지급)
export async function askCareerMentorQuestion(params: {
  careerTitle: string;
  field: string;
  description: string;
  mentorName: string;
  question: string;
}): Promise<CareerInterviewAnswerResult> {
  const basic = checkBasicTextQuality(params.question);
  const sampleHint = `예를 들어 "${params.careerTitle}이(가) 되려면 어떤 공부가 도움이 되나요?" 또는 "일하면서 가장 보람찼던 순간은 언제인가요?"처럼 직업과 관련된 질문을 해 보세요!`;

  if (!basic.ok) {
    return {
      isValid: false,
      answer:
        basic.reason === 'profanity'
          ? '멘토 선생님께 예의 바르고 고운 말로 질문해 주세요!'
          : `"${params.careerTitle}" 직업과 관련된 궁금한 점을 조금 더 구체적인 질문 문장으로 적어 볼까요?`,
      guidingHint: sampleHint,
    };
  }

  // 로컬 환경(API 키 미연결)용 1차 주제 무관 키워드 방어
  const offTopicWords = ['배고파', '점심메뉴', '롤', '마인크래프트', '로블록스', '게임추천', '노래불러'];
  const compactQ = params.question.replace(/\s+/g, '');
  if (offTopicWords.some((w) => compactQ.includes(w))) {
    return {
      isValid: false,
      answer: `지금은 "${params.careerTitle}" 직업 인터뷰 시간이에요! 이 직업이 하는 일이나 필요한 능력에 대해 질문해 볼까요?`,
      guidingHint: sampleHint,
    };
  }

  const fallbackAnswer: CareerInterviewAnswerResult = {
    isValid: true,
    answer: `좋은 질문이에요! ${params.careerTitle}로 일하다 보면 ${params.field} 분야의 지식을 바탕으로 문제를 해결할 때 큰 보람을 느껴요. 지금처럼 호기심을 가지고 『북돋움』 글들을 꾸준히 읽으면 멋진 밑거름이 될 거예요!`,
  };

  const content = await callOpenAIChat({
    temperature: 0.5,
    jsonMode: true,
    messages: [
      {
        role: 'system',
        content: `당신은 초등학생에게 진로를 소개하는 "${params.mentorName}(${params.careerTitle})"입니다.
학생의 질문이 이 직업(${params.careerTitle}, ${params.field})과 관련이 있는지 판단하고 JSON으로만 응답하세요.
1. 욕설, "몰라요/ㅇㅇ" 등 성의 없는 글, 또는 해당 직업·진로·공부와 전혀 무관한 질문(예: 오늘 점심 뭐예요, 게임 얘기 등)이면 isValid: false로 하고 다른 질문을 유도하세요.
2. 직업과 관련된 질문이면 isValid: true로 하고, 초등 5~6학년 눈높이에 맞게 2~3문장으로 따뜻하게 답변하세요.
JSON 형식:
{
  "isValid": true 또는 false,
  "answer": "isValid가 true면 멘토의 답변, false면 관련 질문을 다시 해 보라는 안내",
  "guidingHint": "isValid가 false일 때 추천하는 질문 예시 1~2개"
}`,
      },
      {
        role: 'user',
        content: `직업 설명: ${params.description}\n학생 질문: ${params.question}`,
      },
    ],
  });

  if (!content) return fallbackAnswer;

  try {
    const parsed = JSON.parse(content) as {
      isValid?: boolean;
      answer?: string;
      guidingHint?: string;
    };
    const valid = Boolean(parsed.isValid);
    return {
      isValid: valid,
      answer: parsed.answer || (valid ? fallbackAnswer.answer : '직업과 관련된 질문을 다시 적어 보세요!'),
      guidingHint: valid ? undefined : parsed.guidingHint || sampleHint,
    };
  } catch {
    return fallbackAnswer;
  }
}

// 주제/난이도 기반 맞춤형 보조 지문·퀴즈 생성 (Fallback 내장)
export async function generateCustomPassage(
  category: TopicCategory,
  difficulty: DifficultyLevel,
  keyword?: string
): Promise<ReadingPassage> {
  const topicWord = keyword?.trim() || '함께 살아가는 미래 사회';

  const buildFallback = (): ReadingPassage => {
    const id = `ai-fallback-${Date.now()}`;
    return {
      id,
      unitId: 'ai-custom',
      unitNumber: 0,
      unitConcept: 'AI 맞춤 보충',
      stageNumber: 1,
      stageName: '맞춤 개념 익히기',
      sessions: '보충 학습',
      keywords: [topicWord, category, '통합적 사고'],
      learningObjectives: [`${topicWord}와 관련된 핵심 어휘와 글의 중심 생각을 파악할 수 있다.`],
      standards: [
        {
          code: '6국북돋움02-01',
          area: '내용 확인하기',
          description: '글이나 자료를 읽고 내용 및 개념의 특성을 파악하여 정리한다.',
        },
      ],
      title: `[맞춤 보조 지문] ${topicWord} 속 숨은 원리와 우리의 태도`,
      subtitle: `${difficulty} 눈높이에 맞춘 ${category} 보충 읽기 자료`,
      genre: '교과 융합',
      category,
      difficulty,
      estimatedMinutes: 4,
      xpReward: 30,
      isAIGenerated: true,
      sourceOrgTitle: '쏙독 맞춤형 보조 학습 자료',
      primarySource: '학생 관심 주제 기반 자체 구성 지문 (로컬 기본 생성)',
      paragraphs: [
        `우리가 일상에서 마주하는 '${topicWord}'에는 여러 교과에서 배운 원리와 사회적 약속이 함께 담겨 있습니다. 겉으로 보이는 모습만 보지 않고 "왜 그럴까?"라고 질문하면 숨은 의미를 발견할 수 있습니다.`,
        `특히 ${category} 주제를 살펴볼 때는 내 입장뿐만 아니라 주변 사람과 환경에 미치는 영향을 함께 헤아리는 균형 잡힌 관점이 중요합니다.`,
        `오늘 읽은 내용을 바탕으로 핵심 어휘의 뜻을 확인하고, 일상생활에서 내가 실천할 수 있는 작은 방법도 함께 떠올려 봅시다.`,
      ],
      subPassages: [
        {
          id: `${id}-sub`,
          label: '(보충)',
          title: `${topicWord} 이야기`,
          text: `우리가 일상에서 마주하는 '${topicWord}'에는 여러 원리와 약속이 담겨 있습니다.`,
          source: '쏙독 맞춤형 보충 자료',
        },
      ],
      bukdodumActivities: [],
      vocabList: [
        {
          word: '관점',
          type: '한자어',
          hanja: '觀點',
          hanjaMeaning: '볼 관(觀) + 점 점(點)',
          meaning: '사물이나 현상을 관찰할 때 보고 생각하는 태도나 방향이에요.',
          example: '다양한 관점에서 문제를 바라보면 더 좋은 해결책을 찾을 수 있다.',
        },
        {
          word: '균형',
          type: '한자어',
          hanja: '均衡',
          hanjaMeaning: '고를 균(均) + 저울대 형(衡)',
          meaning: '어느 한쪽으로 치우치지 않고 고르게 조화를 이루는 상태예요.',
          example: '자유와 책임이 균형을 이룰 때 건강한 공동체가 된다.',
        },
      ],
      quizzes: [
        {
          id: `q-fb-1-${Date.now()}`,
          type: 'choice',
          question: `이 글에서 '${topicWord}' 같은 주제를 살펴볼 때 중요하다고 강조한 태도는 무엇인가요?`,
          options: [
            '내 입장만 고집하기',
            '주변 사람과 환경에 미치는 영향을 함께 헤아리는 균형 잡힌 관점',
            '질문하지 않고 그대로 외우기',
            '어려운 단어를 모두 건너뛰기',
          ],
          correctAnswer: '주변 사람과 환경에 미치는 영향을 함께 헤아리는 균형 잡힌 관점',
          explanation: '두 번째 문단에서 주변과 환경을 함께 살피는 균형 잡힌 관점의 중요성을 강조했어요.',
        },
        {
          id: `q-fb-2-${Date.now()}`,
          type: 'ox',
          question: '"왜 그럴까?"라고 질문하며 읽으면 글 속에 숨은 의미를 더 잘 발견할 수 있다.',
          correctAnswer: 'O',
          explanation: '능동적으로 질문하며 읽는 습관은 문해력을 기르는 핵심 방법입니다.',
        },
      ],
    };
  };

  try {
    const prompt = `초등 ${difficulty} 학생을 위한 '${category}' 분야 짧은 교양 지문(키워드: ${topicWord})과 어휘·퀴즈를 JSON으로 생성하세요.
형식:
{
  "title": "제목",
  "subtitle": "부제목",
  "paragraphs": ["문단1", "문단2", "문단3"],
  "vocabList": [
    {"word": "문단 속 단어", "type": "한자어", "hanja": "漢字", "hanjaMeaning": "훈음", "meaning": "초등 눈높이 뜻", "example": "예문"}
  ],
  "quizzes": [
    {"type": "choice", "question": "객관식 질문", "options": ["보기1","보기2","보기3","보기4"], "correctAnswer": "정답 보기 텍스트", "explanation": "해설"},
    {"type": "ox", "question": "OX 질문", "correctAnswer": "O", "explanation": "해설"}
  ]
}`;

    const content = await callOpenAIChat({
      temperature: 0.7,
      jsonMode: true,
      messages: [
        { role: 'system', content: '항상 유효한 JSON 객체로만 응답하는 초등 교육 작가입니다.' },
        { role: 'user', content: prompt },
      ],
    });

    if (!content) return buildFallback();
    const parsed = JSON.parse(content);
    const fb = buildFallback();

    return {
      ...fb,
      id: `ai-passage-${Date.now()}`,
      title: parsed.title || fb.title,
      subtitle: parsed.subtitle || fb.subtitle,
      primarySource: 'OpenAI 맞춤형 생성 보조 지문 (교수·학습 보충용)',
      paragraphs:
        Array.isArray(parsed.paragraphs) && parsed.paragraphs.length > 0
          ? parsed.paragraphs
          : fb.paragraphs,
      vocabList:
        Array.isArray(parsed.vocabList) && parsed.vocabList.length > 0
          ? parsed.vocabList
          : fb.vocabList,
      quizzes:
        Array.isArray(parsed.quizzes) && parsed.quizzes.length > 0
          ? parsed.quizzes.map((q: Record<string, unknown>, idx: number) => ({
              id: `ai-q-${Date.now()}-${idx}`,
              type: (q.type as 'choice' | 'ox' | 'short') || 'choice',
              question: String(q.question || ''),
              options: Array.isArray(q.options) ? q.options.map(String) : undefined,
              correctAnswer: String(q.correctAnswer || ''),
              explanation: String(q.explanation || ''),
            }))
          : fb.quizzes,
    };
  } catch {
    return buildFallback();
  }
}
