import type {
  AIRecommendation,
  DifficultyLevel,
  LearningLog,
  ReadingPassage,
  StudentProfile,
  TopicCategory,
} from '../types/ssokdok';

// ========================================================
// OpenAI API 연동 서비스 (맞춤형 지문·퀴즈 생성 & 학습 로드맵 추천)
// API 키가 없거나 네트워크/호출 오류 시 내장 Fallback으로 안전하게 동작합니다.
// ========================================================

const LS_OPENAI_KEY = 'ssokdok_openai_key_v1';

export function getSavedOpenAIKey(): string {
  try {
    const localKey = localStorage.getItem(LS_OPENAI_KEY);
    if (localKey && localKey.trim().length > 0) return localKey.trim();
  } catch {
    // ignore
  }
  return (import.meta.env.VITE_OPENAI_API_KEY as string | undefined)?.trim() || '';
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

export function hasOpenAIKey(): boolean {
  return getSavedOpenAIKey().length > 0;
}

// 학생 이력 기반 규칙 기반(Fallback) 맞춤형 추천 생성
export function buildFallbackRecommendation(
  student: StudentProfile,
  logs: LearningLog[]
): AIRecommendation {
  const quizLogs = logs.filter((l) => typeof l.score === 'number');
  const avgScore =
    quizLogs.length > 0
      ? Math.round(quizLogs.reduce((acc, l) => acc + (l.score ?? 0), 0) / quizLogs.length)
      : 80;

  const preferredCategory: TopicCategory = student.interests[0] ?? '과학·기술';
  let recommendedDifficulty: DifficultyLevel = student.grade;

  if (avgScore >= 90 && student.grade === '4학년(기초)') {
    recommendedDifficulty = '5학년(표준)';
  } else if (avgScore >= 90 && student.grade === '5학년(표준)') {
    recommendedDifficulty = '6학년(심화)';
  } else if (avgScore < 60 && student.grade === '6학년(심화)') {
    recommendedDifficulty = '5학년(표준)';
  }

  return {
    headline: `${student.name} 학생을 위한 오늘의 맞춤 쏙독 로드맵`,
    summary:
      quizLogs.length > 0
        ? `최근 퀴즈 평균 정답률은 ${avgScore}%예요! ${preferredCategory} 분야에 높은 관심을 보이고 있어, 어휘와 한자어를 함께 익히는 읽기를 추천해요.`
        : `${student.grade} 눈높이에 맞춰 하루 5분 아침 독서 루틴을 시작해 보세요. 관심 주제인 '${preferredCategory}' 지문부터 가볍게 출발하면 좋아요!`,
    nextStepTitle: `${preferredCategory} 맞춤 지문 읽고 퀴즈 3문제 도전하기`,
    nextStepReason:
      avgScore >= 85
        ? '최근 정답률이 높아 한 단계 깊은 어휘와 비유 표현이 담긴 글에 도전하기 좋습니다.'
        : '지문 속 핵심 한자어와 어휘 카드를 먼저 눌러본 뒤 퀴즈를 풀면 정답률이 쑥 올라갑니다.',
    recommendedCategory: preferredCategory,
    recommendedDifficulty,
    source: 'fallback',
  };
}

// OpenAI API를 통한 맞춤형 학습 로드맵 추천
export async function fetchAIRecommendation(
  student: StudentProfile,
  logs: LearningLog[]
): Promise<AIRecommendation> {
  const apiKey = getSavedOpenAIKey();
  if (!apiKey) {
    return buildFallbackRecommendation(student, logs);
  }

  try {
    const recentSummary = logs.slice(0, 6).map((l) => ({
      type: l.activityType,
      title: l.targetTitle,
      score: l.score,
      category: l.category,
    }));

    const prompt = `당신은 초등학교 고학년(4~6학년) 아침 독서·문해력 앱 '쏙독'의 다정한 AI 학습 코치입니다.
학생 정보: 이름=${student.name}, 현재 수준=${student.grade}, 관심사=${student.interests.join(', ')}, 연속 학습일=${student.streakDays}일, 누적 XP=${student.totalXp}
최근 학습 기록: ${JSON.stringify(recentSummary)}

위 학생에게 딱 맞는 오늘의 학습 추천을 JSON으로만 응답하세요.
필수 키:
- headline: 짧은 제목 (20자 내외)
- summary: 학생 데이터를 바탕으로 한 따뜻한 격려와 분석 (2문장)
- nextStepTitle: 오늘 추천하는 구체적 활동 제목
- nextStepReason: 추천 이유 (1문장)
- recommendedCategory: 다음 중 하나 ["사회·시사", "과학·기술", "문학·인문", "예술·문화", "환경·경제"]
- recommendedDifficulty: 다음 중 하나 ["4학년(기초)", "5학년(표준)", "6학년(심화)"]`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        temperature: 0.7,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: '항상 유효한 JSON 객체로만 답변하는 초등 문해력 교육 코치입니다.' },
          { role: 'user', content: prompt },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI HTTP ${response.status}`);
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) throw new Error('빈 응답');

    const parsed = JSON.parse(content);
    return {
      headline: parsed.headline || `${student.name} 학생의 AI 맞춤 추천`,
      summary: parsed.summary || '오늘도 5분 쏙독으로 문해력을 키워요!',
      nextStepTitle: parsed.nextStepTitle || '맞춤 지문 읽기 도전',
      nextStepReason: parsed.nextStepReason || '관심 주제와 학습 수준에 맞춘 추천이에요.',
      recommendedCategory: parsed.recommendedCategory || student.interests[0] || '과학·기술',
      recommendedDifficulty: parsed.recommendedDifficulty || student.grade,
      source: 'openai',
    };
  } catch (error) {
    console.warn('[쏙독 OpenAI] 추천 생성 실패, Fallback 사용:', error);
    return buildFallbackRecommendation(student, logs);
  }
}

// OpenAI API를 통한 맞춤형 지문 + 어휘/한자어 + 퀴즈 생성 (Fallback 포함)
export async function generateCustomPassage(
  category: TopicCategory,
  difficulty: DifficultyLevel,
  keyword?: string
): Promise<ReadingPassage> {
  const apiKey = getSavedOpenAIKey();

  const buildFallbackPassage = (): ReadingPassage => {
    const topicWord = keyword?.trim() || '미래 도시';
    return {
      id: `ai-fallback-${Date.now()}`,
      title: `[맞춤 생성] ${topicWord}와(과) 함께 여는 ${category} 이야기`,
      subtitle: `${difficulty} 눈높이에 맞춰 구성된 쏙독 스마트 큐레이션 지문`,
      genre: '교과 융합',
      category,
      difficulty,
      estimatedMinutes: 5,
      xpReward: 35,
      isAIGenerated: true,
      paragraphs: [
        `우리가 매일 마주하는 ${topicWord} 속에는 교과서에서 배운 원리와 재미있는 배경지식이 숨어 있습니다. 겉으로 보기에는 평범해 보여도 "왜 그럴까?"라는 질문을 던지면 새로운 세상이 열립니다.`,
        `특히 ${category} 분야에서는 여러 현상을 따로 떼어 보지 않고 서로 연결해 생각하는 통합적 사고가 중요합니다. 작은 변화 하나가 우리 생활과 사회 전체에 큰 영향을 미치기 때문입니다.`,
        `오늘 아침 5분 동안 ${topicWord}에 담긴 핵심 개념을 차근차근 살펴보고, 글 속의 한자어와 비유 표현을 익히며 나만의 생각을 정리해 봅시다.`,
      ],
      vocabList: [
        {
          word: '배경지식',
          type: '한자어',
          hanja: '背景知識',
          hanjaMeaning: '등 배(背) + 경치 경(景) + 알 지(知) + 알 식(識)',
          meaning: '어떤 글을 이해할 때 바탕이 되는 기존의 지식과 경험',
          example: '과학 상식을 많이 알면 신문 기사를 읽을 때 배경지식이 되어 이해가 빨라진다.',
        },
        {
          word: '통합적 사고',
          type: '어휘',
          meaning: '여러 가지 지식과 관점을 하나로 아울러 생각하는 힘',
          example: '환경 문제를 해결하려면 과학과 경제를 함께 보는 통합적 사고가 필요하다.',
        },
        {
          word: '새로운 세상이 열립니다',
          type: '비유',
          meaning: '몰랐던 사실을 알게 되어 생각의 폭이 넓어지고 흥미가 생김을 비유한 표현',
          example: '책 한 권을 깊게 읽으면 마치 새로운 세상이 열리는 기분이 든다.',
        },
      ],
      quizzes: [
        {
          id: `q-fb-1-${Date.now()}`,
          type: 'choice',
          question: `이 글에서 ${category} 분야를 이해하기 위해 특히 중요하다고 말한 것은 무엇인가요?`,
          options: [
            '무조건 빠르게 외우기',
            '서로 연결해 생각하는 통합적 사고',
            '질문하지 않고 넘어가기',
            '어려운 단어를 건너뛰기',
          ],
          correctAnswer: '서로 연결해 생각하는 통합적 사고',
          explanation: '두 번째 문단에서 여러 현상을 연결해 보는 통합적 사고의 중요성을 설명했습니다.',
        },
        {
          id: `q-fb-2-${Date.now()}`,
          type: 'ox',
          question: '글을 읽을 때 기존의 배경지식과 질문을 활용하면 이해가 더 깊어진다.',
          correctAnswer: 'O',
          explanation: '배경지식과 호기심 있는 질문은 문해력을 높이는 핵심 방법입니다.',
        },
        {
          id: `q-fb-3-${Date.now()}`,
          type: 'short',
          question: '글에서 글을 이해할 때 바탕이 되는 기존 지식을 뜻하는 한자어는 무엇인가요? (네 글자)',
          correctAnswer: '배경지식',
          explanation: '배경지식(背景知識)은 글을 읽고 이해하는 데 바탕이 되는 지식입니다.',
        },
      ],
    };
  };

  if (!apiKey) {
    return buildFallbackPassage();
  }

  try {
    const prompt = `초등학교 고학년(${difficulty}) 학생이 아침 독서 시간에 5분 동안 읽을 수 있는 '${category}' 주제의 짧은 교양 지문과 학습 자료를 JSON으로 생성하세요.
${keyword ? `핵심 키워드: ${keyword}` : ''}

반드시 아래 JSON 형식을 지키세요:
{
  "title": "흥미로운 제목",
  "subtitle": "부제목",
  "genre": "교과 융합",
  "paragraphs": ["문단1", "문단2", "문단3", "문단4"],
  "vocabList": [
    {
      "word": "문단에 실제 등장하는 핵심 어휘",
      "type": "한자어" 또는 "어휘" 또는 "비유",
      "hanja": "한자어인 경우 한자(예: 吸收), 아니면 빈 문자열",
      "hanjaMeaning": "한자 뜻풀이, 아니면 빈 문자열",
      "meaning": "초등학생 눈높이 뜻풀이",
      "example": "짧은 예문"
    }
  ],
  "quizzes": [
    {
      "type": "choice",
      "question": "객관식 문제",
      "options": ["보기1", "보기2", "보기3", "보기4"],
      "correctAnswer": "정답 보기 텍스트",
      "explanation": "해설"
    },
    {
      "type": "ox",
      "question": "OX 문제",
      "correctAnswer": "O" 또는 "X",
      "explanation": "해설"
    },
    {
      "type": "short",
      "question": "단답형 문제",
      "correctAnswer": "정답 단어",
      "explanation": "해설"
    }
  ]
}`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        temperature: 0.7,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: '당신은 초등 고학년 교양 잡지 "독서평설" 스타일의 문해력 콘텐츠 작가입니다. JSON으로만 응답하세요.',
          },
          { role: 'user', content: prompt },
        ],
      }),
    });

    if (!response.ok) throw new Error(`OpenAI HTTP ${response.status}`);
    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) throw new Error('빈 응답');

    const parsed = JSON.parse(content);
    return {
      id: `ai-passage-${Date.now()}`,
      title: parsed.title || `${category} 맞춤 쏙독`,
      subtitle: parsed.subtitle || `${difficulty} AI 맞춤 지문`,
      genre: '교과 융합',
      category,
      difficulty,
      estimatedMinutes: 5,
      xpReward: 35,
      isAIGenerated: true,
      paragraphs: Array.isArray(parsed.paragraphs) && parsed.paragraphs.length > 0
        ? parsed.paragraphs
        : buildFallbackPassage().paragraphs,
      vocabList: Array.isArray(parsed.vocabList) ? parsed.vocabList : [],
      quizzes: Array.isArray(parsed.quizzes)
        ? parsed.quizzes.map((q: Record<string, unknown>, idx: number) => ({
            id: `ai-q-${Date.now()}-${idx}`,
            type: (q.type as 'choice' | 'ox' | 'short') || 'choice',
            question: String(q.question || ''),
            options: Array.isArray(q.options) ? q.options.map(String) : undefined,
            correctAnswer: String(q.correctAnswer || ''),
            explanation: String(q.explanation || ''),
          }))
        : buildFallbackPassage().quizzes,
    };
  } catch (error) {
    console.warn('[쏙독 OpenAI] 맞춤 지문 생성 실패, Fallback 사용:', error);
    return buildFallbackPassage();
  }
}
