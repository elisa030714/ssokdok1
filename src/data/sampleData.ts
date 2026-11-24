import type {
  CareerProfile,
  CrosswordPuzzle,
  DebateComment,
  DebateTopic,
  ReadingPassage,
  StudentProfile,
  TriviaCard,
} from '../types/ssokdok';

// 오늘 날짜 YYYY-MM-DD 반환 헬퍼
export function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// 초등학생 동기 부여를 위한 레벨 & 칭호 시스템
const LEVEL_TITLES = [
  { title: '새싹 독서가', emoji: '🌱' },
  { title: '호기심 탐험가', emoji: '🔍' },
  { title: '어휘 마법사', emoji: '✨' },
  { title: '교양 척척박사', emoji: '🎓' },
  { title: '생각 대장장이', emoji: '🏆' },
  { title: '전설의 쏙독왕', emoji: '👑' },
];

export function getLevelInfo(totalXp: number) {
  const level = Math.floor(totalXp / 100) + 1;
  const idx = Math.min(LEVEL_TITLES.length - 1, level - 1);
  const currentLevelXp = totalXp % 100;
  return {
    level,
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
    interests: ['과학·기술', '사회·시사'],
    totalXp: 340,
    todayXp: 20,
    dailyGoalXp: 50,
    streakDays: 4,
    lastActiveDate: getTodayDateString(),
    completedIds: ['trivia-science-1'],
    badges: ['첫 쏙독 완료', '3일 연속 학습'],
  },
  {
    id: 'student-seoyeon',
    name: '이서연',
    grade: '6학년(심화)',
    avatarEmoji: '🦉',
    interests: ['문학·인문', '예술·문화'],
    totalXp: 520,
    todayXp: 30,
    dailyGoalXp: 60,
    streakDays: 7,
    lastActiveDate: getTodayDateString(),
    completedIds: ['passage-literature-1', 'career-writer'],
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

// 1. 수준별 지문 + 어휘/한자어/비유 + 다유형 퀴즈 데이터 (저작권 안전 자체 각색·집필)
export const SAMPLE_PASSAGES: ReadingPassage[] = [
  {
    id: 'passage-science-1',
    title: '도시의 열섬 현상을 식히는 초록 지붕',
    subtitle: '옥상 정원이 우리 동네 기온을 낮추는 과학적 원리',
    genre: '신문 기사',
    category: '환경·경제',
    difficulty: '5학년(표준)',
    estimatedMinutes: 4,
    xpReward: 30,
    paragraphs: [
      '한여름 대낮에 아스팔트 도로 위를 걸으면 마치 거대한 프라이팬 위를 걷는 것처럼 후끈한 열기가 올라옵니다. 이처럼 도시 중심부의 기온이 주변 농촌이나 숲보다 유독 높게 나타나는 현상을 열섬 현상이라고 부릅니다.',
      '콘크리트 건물과 아스팔트는 햇빛의 열기를 빠르게 흡수해 오래 품고 있습니다. 게다가 자동차와 에어컨에서 뿜어져 나오는 인공 열기까지 더해져 도시는 밤이 되어도 쉽게 식지 않습니다.',
      '이 문제를 해결하기 위해 많은 도시가 건물 옥상에 흙을 덮고 식물을 심는 옥상 녹화를 늘리고 있습니다. 식물은 잎의 기공을 통해 수분을 내보내는 증산 작용을 하면서 주변의 열기를 빼앗아 공기를 시원하게 만들어 줍니다.',
      '실제로 옥상 정원이 조성된 건물은 일반 건물보다 여름철 실내 온도가 평균 2~3도 낮아져 냉방 에너지도 크게 절약됩니다. 작은 초록 지붕 하나가 도시 전체의 숨통을 틔워 주는 셈입니다.',
    ],
    vocabList: [
      {
        word: '열섬 현상',
        type: '어휘',
        meaning: '도시의 기온이 주변 지역보다 섬처럼 유독 높아지는 현상이에요.',
        example: '여름철 빌딩이 밀집한 도심에서는 열섬 현상이 뚜렷하게 나타난다.',
      },
      {
        word: '흡수',
        type: '한자어',
        hanja: '吸收',
        hanjaMeaning: '마실 흡(吸) + 거둘 수(收)',
        meaning: '빛이나 열, 액체 따위를 빨아들이는 것을 뜻해요.',
        example: '검은색 옷은 흰색 옷보다 햇빛을 더 많이 흡수한다.',
      },
      {
        word: '증산 작용',
        type: '한자어',
        hanja: '蒸散作用',
        hanjaMeaning: '찔 증(蒸) + 흩어질 산(散)',
        meaning: '식물 잎을 통해 물이 수증기가 되어 공기 중으로 날아가는 현상이에요.',
        example: '나무가 많은 숲이 시원한 이유는 활발한 증산 작용 덕분이다.',
      },
      {
        word: '숨통을 틔워 주는 셈',
        type: '비유',
        meaning: '답답하고 힘든 상황을 시원하고 여유롭게 해결해 준다는 비유 표현이에요.',
        example: '동네에 작은 공원이 생기자 주민들의 숨통이 트였다.',
      },
    ],
    quizzes: [
      {
        id: 'q-sci-1',
        type: 'choice',
        question: '도시에서 "열섬 현상"이 일어나는 이유로 알맞지 않은 것은 무엇일까요?',
        options: [
          '콘크리트와 아스팔트가 열기를 오래 품고 있어서',
          '자동차와 에어컨에서 뜨거운 열기가 나와서',
          '건물 옥상에 식물을 너무 많이 심어서',
          '주변 농촌보다 숲과 나무가 부족해서',
        ],
        correctAnswer: '건물 옥상에 식물을 너무 많이 심어서',
        explanation: '옥상에 식물을 심는 것(옥상 녹화)은 열섬 현상을 줄여 주는 좋은 해결 방법이에요!',
      },
      {
        id: 'q-sci-2',
        type: 'ox',
        question: '식물이 수분을 내보내는 "증산 작용"은 주변 공기의 열기를 빼앗아 시원하게 만든다.',
        correctAnswer: 'O',
        explanation: '물이 수증기로 변하면서 주변 열을 흡수하기 때문에 공기가 시원해진답니다.',
      },
      {
        id: 'q-sci-3',
        type: 'short',
        question: '건물 옥상에 흙을 덮고 식물을 심어 온도를 낮추는 방법을 무엇이라고 하나요? (띄어쓰기 상관없음)',
        correctAnswer: '옥상 녹화',
        explanation: '세 번째 문단에서 건물 옥상에 식물을 심는 방법을 "옥상 녹화"라고 소개했어요.',
      },
    ],
  },
  {
    id: 'passage-literature-1',
    title: '할머니의 오래된 나무 도마',
    subtitle: '사물의 흔적 속에 담긴 가족의 시간과 마음 읽기',
    genre: '소설·문학',
    category: '문학·인문',
    difficulty: '4학년(기초)',
    estimatedMinutes: 4,
    xpReward: 30,
    paragraphs: [
      '부엌 한쪽에 자리 잡은 할머니의 나무 도마는 가운데가 옴폭 패어 있습니다. 새 도마를 사 드리겠다고 어머니가 말씀하실 때마다 할머니는 손사래를 치십니다.',
      '도마 위에는 세월의 나이테처럼 촘촘한 칼자국이 새겨져 있습니다. 명절마다 온 가족이 둘러앉아 먹던 전을 부치기 위해 호박을 썰고, 내 생일날 미역국에 넣을 고기를 다지던 흔적입니다.',
      '어느 날 내가 도마를 쓰다듬으며 울퉁불퉁하다고 말하자, 할머니는 빙그레 웃으시며 말씀하셨습니다. "이 칼자국들은 모두 우리 식구들이 건강하게 밥을 먹었다는 기록이란다."',
      '그날 이후 내 눈에 낡은 도마는 더 이상 볼품없는 나무판이 아니었습니다. 가족을 향한 할머니의 정성이 켜켜이 쌓인 보물 지도처럼 보였습니다.',
    ],
    vocabList: [
      {
        word: '손사래',
        type: '어휘',
        meaning: '거절하거나 말릴 때 손을 펴서 옆으로 내젓는 몸짓이에요.',
        example: '친구가 선물을 주려 하자 민수는 괜찮다며 손사래를 쳤다.',
      },
      {
        word: '세월의 나이테처럼',
        type: '비유',
        meaning: '나무에 해마다 나이테가 생기듯, 오랜 시간 동안 쌓인 흔적을 비유한 말이에요.',
        example: '할아버지의 손 주름은 세월의 나이테처럼 깊었다.',
      },
      {
        word: '정성',
        type: '한자어',
        hanja: '精誠',
        hanjaMeaning: '정밀할 정(精) + 참 성(誠)',
        meaning: '온 힘을 다하려는 참되고 따뜻한 마음을 뜻해요.',
        example: '정성을 담아 쓴 손편지는 받는 사람에게 큰 감동을 준다.',
      },
    ],
    quizzes: [
      {
        id: 'q-lit-1',
        type: 'choice',
        question: '할머니가 오래된 나무 도마를 계속 아껴 쓰시는 진짜 이유는 무엇인가요?',
        options: [
          '새 도마가 너무 무거워서 들기 힘들기 때문',
          '도마의 칼자국에 가족을 위한 추억과 정성이 담겨 있기 때문',
          '나무 도마가 플라스틱 도마보다 비싸기 때문',
          '요리를 거의 하지 않으시기 때문',
        ],
        correctAnswer: '도마의 칼자국에 가족을 위한 추억과 정성이 담겨 있기 때문',
        explanation: '할머니에게 칼자국은 식구들이 건강하게 밥을 먹었다는 소중한 기록이에요.',
      },
      {
        id: 'q-lit-2',
        type: 'ox',
        question: '"나"는 처음부터 할머니의 낡은 도마를 보물 지도처럼 멋지다고 생각했다.',
        correctAnswer: 'X',
        explanation: '처음에는 울퉁불퉁하다고 생각했지만, 할머니의 말씀을 듣고 나서 보물 지도처럼 보였어요.',
      },
      {
        id: 'q-lit-3',
        type: 'short',
        question: '거절하거나 말릴 때 손을 펴서 내젓는 몸짓을 뜻하는 우리말은 무엇인가요? (세 글자)',
        correctAnswer: '손사래',
        explanation: '첫 문단에 나온 "손사래"가 정답이에요!',
      },
    ],
  },
  {
    id: 'passage-society-1',
    title: '알고리즘이 골라 주는 영상, 내 생각은 누가 고를까?',
    subtitle: '미디어 리터러시와 확증 편향 이해하기',
    genre: '비문학',
    category: '사회·시사',
    difficulty: '6학년(심화)',
    estimatedMinutes: 5,
    xpReward: 35,
    paragraphs: [
      '영상 앱에서 우주 영상을 하나 보고 나면, 다음 화면에는 신기하게도 우주 관련 영상이 줄줄이 나타납니다. 사용자의 시청 기록을 분석해 취향에 맞는 영상을 띄워 주는 추천 알고리즘 덕분입니다.',
      '추천 알고리즘은 좋아하는 정보를 빠르게 찾게 해 주어 편리합니다. 하지만 내가 이미 좋아하는 생각과 비슷한 영상만 계속 보게 되면, 마치 거품 속에 갇힌 것처럼 다른 생각을 접하기 어려워집니다.',
      '이처럼 내 생각과 똑같은 정보만 믿고, 반대되는 근거는 외면하려는 태도를 확증 편향이라고 합니다. 알고리즘이 비슷한 영상만 보여 줄수록 이러한 편향은 더 깊어질 수 있습니다.',
      '그래서 똑똑한 독자는 추천 목록만 따라가지 않고, 스스로 다른 입장도 찾아보며 "반대쪽에서는 어떻게 생각할까?"라고 질문하는 비판적 읽기 습관을 기릅니다.',
    ],
    vocabList: [
      {
        word: '알고리즘',
        type: '어휘',
        meaning: '문제를 해결하기 위해 컴퓨터가 따르는 정해진 규칙과 순서예요.',
        example: '검색 엔진의 알고리즘은 입력한 단어와 관련 높은 글을 찾아 준다.',
      },
      {
        word: '확증 편향',
        type: '한자어',
        hanja: '確證偏向',
        hanjaMeaning: '굳을 확(確) + 증거 증(證) + 치우칠 편(偏) + 향할 향(向)',
        meaning: '원래 내 생각과 맞는 정보만 믿고, 다른 의견은 무시하려는 성향이에요.',
        example: '확증 편향에 빠지지 않으려면 여러 관점의 글을 비교해 읽어야 한다.',
      },
      {
        word: '거품 속에 갇힌 것처럼',
        type: '비유',
        meaning: '바깥의 다양한 의견을 보지 못하고 내 취향 속에만 갇힌 상태를 비유한 표현이에요.',
        example: '편향된 정보만 보면 보이지 않는 거품 속에 갇히기 쉽다.',
      },
    ],
    quizzes: [
      {
        id: 'q-soc-1',
        type: 'choice',
        question: '추천 알고리즘에만 의존할 때 생길 수 있는 문제점은 무엇인가요?',
        options: [
          '영상의 화질이 점점 흐려진다.',
          '비슷한 생각만 접해 다른 관점을 이해하기 어려워진다.',
          '스마트폰 배터리가 두 배로 늘어난다.',
          '원하는 영상을 하나도 볼 수 없게 된다.',
        ],
        correctAnswer: '비슷한 생각만 접해 다른 관점을 이해하기 어려워진다.',
        explanation: '내 취향의 정보만 계속 보면 다양한 의견을 접하기 어려워져요.',
      },
      {
        id: 'q-soc-2',
        type: 'ox',
        question: '내 생각과 일치하는 정보만 골라 믿으려는 성향을 "확증 편향"이라고 한다.',
        correctAnswer: 'O',
        explanation: '확증 편향(確證偏向)은 기존 믿음에 치우쳐 정보를 받아들이는 태도예요.',
      },
      {
        id: 'q-soc-3',
        type: 'short',
        question: '추천 목록만 따라가지 않고 스스로 다양한 관점을 따져 보며 읽는 습관을 무엇이라고 했나요?',
        correctAnswer: '비판적 읽기',
        explanation: '마지막 문단에서 강조한 "비판적 읽기"가 정답이에요!',
      },
    ],
  },
  {
    id: 'passage-art-1',
    title: '점 하나가 모여 풍경이 되다, 쇠라의 점묘법',
    subtitle: '미술과 빛의 과학이 만난 신기한 그림 기법',
    genre: '교과 융합',
    category: '예술·문화',
    difficulty: '5학년(표준)',
    estimatedMinutes: 4,
    xpReward: 30,
    paragraphs: [
      '초록색을 칠하고 싶을 때 보통은 팔레트 위에서 노란색과 파란색 물감을 섞습니다. 그런데 프랑스 화가 조르주 쇠라는 물감을 섞지 않고 도화지에 노란 점과 파란 점을 아주 작게 나란히 찍었습니다.',
      '가까이서 보면 색깔 점들이 어지럽게 흩어져 보이지만, 몇 걸음 뒤로 물러서서 보면 놀라운 일이 벌어집니다. 우리 눈의 망막이 노란 빛과 파란 빛을 합쳐 맑은 초록색으로 느끼는 것입니다.',
      '이처럼 작은 색 점을 촘촘히 찍어 빛이 섞이는 효과를 내는 그림 기법을 점묘법이라고 합니다. 쇠라는 빛과 색의 과학 원리를 열심히 공부한 과학자 같은 화가였습니다.',
      '오늘날 우리가 보는 스마트폰과 모니터 화면도 아주 작은 빨강·초록·파랑 점(픽셀)들이 모여 색을 만든다니, 100년 전 화가의 아이디어와 꼭 닮았지요?',
    ],
    vocabList: [
      {
        word: '점묘법',
        type: '한자어',
        hanja: '點描法',
        hanjaMeaning: '점 점(點) + 그릴 묘(描) + 법 법(法)',
        meaning: '물감을 섞지 않고 작은 색 점을 촘촘히 찍어 그리는 회화 기법이에요.',
        example: '쇠라의 점묘법 그림은 멀리서 볼 때 색이 더 생생하게 보인다.',
      },
      {
        word: '망막',
        type: '어휘',
        meaning: '눈의 가장 안쪽에서 빛과 색을 느껴 뇌로 전달하는 신경 막이에요.',
        example: '빛이 망막에 닿아야 우리는 사물의 모습을 볼 수 있다.',
      },
      {
        word: '과학자 같은 화가',
        type: '비유',
        meaning: '느낌으로만 그리지 않고 빛과 색의 과학 원리를 연구해 그림을 그린 모습을 비유했어요.',
        example: '쇠라는 색채 원리를 꼼꼼히 계산한 과학자 같은 화가였다.',
      },
    ],
    quizzes: [
      {
        id: 'q-art-1',
        type: 'choice',
        question: '쇠라가 물감을 섞지 않고 작은 점을 나란히 찍어 그린 이유는 무엇인가요?',
        options: [
          '붓이 부러져서 선을 그을 수 없어서',
          '물감을 아껴 쓰려고',
          '멀리서 볼 때 눈에서 빛이 합쳐져 더 맑고 선명한 색으로 보이게 하려고',
          '그림을 10분 만에 빨리 끝내려고',
        ],
        correctAnswer: '멀리서 볼 때 눈에서 빛이 합쳐져 더 맑고 선명한 색으로 보이게 하려고',
        explanation: '물감을 직접 섞으면 탁해지지만, 점으로 찍으면 빛이 섞여 훨씬 맑아 보여요!',
      },
      {
        id: 'q-art-2',
        type: 'ox',
        question: '점묘법의 원리는 오늘날 스마트폰이나 모니터 화면(픽셀)이 색을 내는 원리와 닮았다.',
        correctAnswer: 'O',
        explanation: '화면의 작은 픽셀 점들도 우리 눈에서 합쳐져 여러 색으로 보인답니다.',
      },
      {
        id: 'q-art-3',
        type: 'short',
        question: '작은 색 점을 촘촘히 찍어 그림을 그리는 화법을 무엇이라고 하나요? (세 글자)',
        correctAnswer: '점묘법',
        explanation: '점(點)으로 그리는(描) 법(法), 바로 "점묘법"입니다!',
      },
    ],
  },
];

// 2. 교과 연계 상식 코너 데이터
export const SAMPLE_TRIVIA: TriviaCard[] = [
  {
    id: 'trivia-science-1',
    subject: '과학',
    emoji: '🌤️',
    title: '왜 낮 하늘은 파랗고 저녁노을은 붉을까?',
    summary: '빛의 산란(흩어짐) 현상으로 푸는 하늘색의 비밀',
    detail:
      '햇빛에는 무지개 색깔이 모두 섞여 있어요. 그중 파란 빛은 공기 알갱이와 부딪혀 사방으로 잘 흩어지기(산란) 때문에 낮 하늘이 파랗게 보여요. 반대로 해 질 무렵에는 햇빛이 멀리 돌아오면서 파란 빛은 다 흩어지고, 멀리까지 잘 가는 붉은 빛만 우리 눈에 도착해 노을이 붉게 보인답니다!',
    funFact: '공기가 없는 달에서는 낮에도 하늘이 파랗지 않고 우주처럼 새까맣게 보여요!',
    checkQuestion: '낮 하늘이 파랗게 보이는 이유는 파란 빛이 공기 중에서 잘 무엇되기 때문일까요?',
    checkOptions: ['산란(흩어짐)', '얼어붙음', '사라짐'],
    checkAnswer: '산란(흩어짐)',
    checkExplanation: '파란 빛이 공기 알갱이에 부딪혀 사방으로 산란되기 때문이에요!',
    xpReward: 15,
  },
  {
    id: 'trivia-society-1',
    subject: '사회',
    emoji: '🪙',
    title: '용돈 쓰기 전 꼭 떠올려 봐! "기회비용"',
    summary: '하나를 선택했을 때 포기해야 하는 가장 아쉬운 가치',
    detail:
      '용돈 5,000원으로 만화책을 사면, 같은 돈으로 사 먹을 수 있었던 떡볶이는 포기해야 하지요? 이처럼 하나를 선택하느라 포기한 것들 가운데 가장 가치가 큰 것을 경제 용어로 "기회비용"이라고 불러요.',
    funFact: '시간도 기회비용이 있어요! 게임 1시간을 선택하면 축구 1시간 할 기회를 포기한 셈이에요.',
    checkQuestion: '무언가를 선택할 때 포기한 다른 선택지 중 가장 큰 가치를 무엇이라고 할까요?',
    checkOptions: ['기회비용', '용돈기입장', '할인쿠폰'],
    checkAnswer: '기회비용',
    checkExplanation: '포기한 기회 중 가장 아쉬운 큰 가치를 "기회비용"이라고 해요!',
    xpReward: 15,
  },
  {
    id: 'trivia-art-1',
    subject: '예술',
    emoji: '🐯',
    title: '옛날 사람들이 소원을 담아 그린 그림, "민화"',
    summary: '익살스러운 호랑이와 책장 그림에 숨은 이야기',
    detail:
      '조선 시대 민화는 유명한 도화서 화가가 아니라 평범한 백성들이 행복과 건강을 빌며 그린 생활 그림이에요. 기쁜 소식을 전하는 까치와 친근한 호랑이를 그린 "작호도", 책과 학용품을 가득 그려 공부 잘하기를 바란 "책가도"가 유명해요.',
    funFact: '민화 속 호랑이는 무섭기보다 바보 같고 귀여운 표정을 짓고 있어서 정감이 넘쳐요!',
    checkQuestion: '책을 사랑하고 학업 성취를 바라며 책장과 문방구를 그린 민화는 무엇일까요?',
    checkOptions: ['책가도', '산수화', '초상화'],
    checkAnswer: '책가도',
    checkExplanation: '책과 서가의 물건을 그린 그림을 "책가도(책거리)"라고 불러요!',
    xpReward: 15,
  },
  {
    id: 'trivia-fusion-1',
    subject: '융합',
    emoji: '🐦',
    title: '자연을 흉내 내 발명한다! "생체 모방 기술"',
    summary: '물총새 부리를 닮은 고속열차와 흰개미 집 빌딩',
    detail:
      '고속열차가 터널을 지날 때 나는 큰 소리를 어떻게 줄였을까요? 물속으로 첨벙 소리 없이 다이빙하는 "물총새"의 뾰족한 부리 모양을 본떠 열차 앞부분을 만들었더니 소음이 확 줄었어요! 이처럼 자연 생물의 지혜를 본뜬 기술을 "생체 모방 기술"이라고 해요.',
    funFact: '도꼬마리 열매의 갈고리가 옷에 달라붙는 것을 보고 찍찍이(벨크로)도 발명되었어요!',
    checkQuestion: '자연 속 생물의 모양이나 원리를 본떠 새로운 기술을 만드는 것을 무엇이라고 하나요?',
    checkOptions: ['생체 모방 기술', '시간 여행 기술', '무중력 기술'],
    checkAnswer: '생체 모방 기술',
    checkExplanation: '생물의 특징을 모방해 문제를 해결하는 "생체 모방 기술"이에요!',
    xpReward: 15,
  },
];

// 3. 토론 거리 데이터
export const SAMPLE_DEBATES: DebateTopic[] = [
  {
    id: 'debate-smartphone',
    emoji: '📱',
    title: '초등학생 스마트폰 사용 시간, 어른들과 규칙으로 정해야 할까?',
    category: '디지털 생활',
    background:
      '스마트폰은 숙제 검색이나 친구 연락에 편리하지만, 밤늦게까지 쇼츠 영상을 보느라 아침에 피곤해하는 친구들도 많아요. 규칙으로 시간을 정하는 게 좋을까요, 스스로 조절하게 맡기는 게 좋을까요?',
    proPoints: [
      '잠을 푹 자고 아침 독서나 운동에 집중하는 건강한 습관을 만들 수 있어요.',
      '스스로 멈추기 힘들 때 약속된 규칙이 있으면 절제하기가 훨씬 쉬워요.',
    ],
    conPoints: [
      '억지로 막으면 몰래 쓰고 싶어져요. 스스로 계획하고 지키는 연습이 더 중요해요.',
      '숙제 자료를 찾거나 가족에게 연락할 때 갑자기 잠기면 불편해요.',
    ],
    initialProCount: 18,
    initialConCount: 11,
  },
  {
    id: 'debate-ai-art',
    emoji: '🎨',
    title: '인공지능(AI)이 몇 초 만에 그린 그림도 "예술 작품"으로 상을 줄 수 있을까?',
    category: '과학 · 예술',
    background:
      '글자로 설명만 적으면 멋진 그림을 그려 주는 AI가 나타났어요. 이런 AI 그림이 미술 대회에서 사람이 직접 그린 그림과 함께 상을 받아도 괜찮을까요?',
    proPoints: [
      'AI에게 어떤 장면을 그릴지 상상하고 명령어를 다듬는 것도 멋진 창의력이에요.',
      '손재주가 부족한 사람도 머릿속 상상을 멋진 예술로 표현할 수 있어요.',
    ],
    conPoints: [
      'AI는 기존 화가들의 그림을 학습해 섞은 것이라 사람의 땀과 마음이 없어요.',
      '며칠 동안 직접 붓으로 정성껏 그린 사람들이 억울해질 수 있어요.',
    ],
    initialProCount: 14,
    initialConCount: 19,
  },
  {
    id: 'debate-veggie-lunch',
    emoji: '🥗',
    title: '지구를 위해 학교 급식에 "일주일에 하루 채식 급식"을 해야 할까?',
    category: '환경 · 학교생활',
    background:
      '소나 돼지를 기를 때 나오는 온실가스를 줄이기 위해, 일주일에 한 번은 고기 대신 채소·두부·콩 위주로 급식을 먹는 학교들이 생기고 있어요.',
    proPoints: [
      '기후 위기를 막는 환경 보호 실천을 친구들과 함께 직접 해볼 수 있어요.',
      '평소 편식하던 채소도 맛있게 먹어 보는 건강한 기회가 돼요.',
    ],
    conPoints: [
      '자라나는 초등학생에게는 고기 단백질도 골고루 필요하고 먹고 싶은 자유가 있어요.',
      '입맛에 맞지 않아 남기는 반찬이 많아지면 오히려 음식물 쓰레기가 늘어나요.',
    ],
    initialProCount: 15,
    initialConCount: 16,
  },
];

export const INITIAL_DEBATE_COMMENTS: DebateComment[] = [
  {
    id: 'cmt-1',
    topicId: 'debate-smartphone',
    authorName: '이서연(6학년)',
    stance: '찬성',
    content: '밤 9시 이후에는 거실 충전기에 두기로 약속했더니 아침에 눈이 번쩍 떠져서 책 읽기가 좋아졌어요!',
    createdAt: '2026-11-23 08:40',
  },
  {
    id: 'cmt-2',
    topicId: 'debate-smartphone',
    authorName: '김민준(5학년)',
    stance: '반대',
    content: '무조건 금지하기보다 내가 일주일 계획표를 직접 짜고 지키면 칭찬해 주는 방식이 더 좋아요.',
    createdAt: '2026-11-23 09:10',
  },
  {
    id: 'cmt-3',
    topicId: 'debate-ai-art',
    authorName: '박지호(4학년)',
    stance: '반대',
    content: 'AI 그림 부문은 따로 대회를 열면 좋겠어요! 직접 그린 사람이랑 같이 경쟁하면 불공평해요.',
    createdAt: '2026-11-22 16:20',
  },
];

// 4. 진로 및 직업 탐구 데이터 (현직자 미니 인터뷰 포함!)
export const SAMPLE_CAREERS: CareerProfile[] = [
  {
    id: 'career-climate',
    emoji: '🌍',
    mentorName: '푸른숲 연구원 멘토',
    title: '기후위기 대응 전문가',
    field: '환경 · 지구과학',
    tagline: '뜨거워지는 지구를 식히고 초록 도시를 설계하는 지구 수비대',
    description:
      '이상 기후와 도시 열섬 현상의 원인을 찾아내고, 에너지를 아끼는 친환경 정책이나 옥상 정원 같은 초록 도시 프로젝트를 만드는 미래 유망 직업이에요.',
    dailyTasks: [
      '우리 동네 기온과 탄소 배출 데이터 살펴보기',
      '건물 옥상 녹화·태양광 에너지 아이디어 제안하기',
      '어린이와 시민에게 환경 보호 방법 알리기',
    ],
    keySkills: ['과학 호기심', '자료 살펴보기', '설득력 있게 말하기'],
    relatedSubjects: ['과학', '사회', '실과'],
    interview: [
      {
        question: '초등학생 때 어떤 것에 관심이 많으셨나요?',
        answer:
          '날씨 뉴스를 보면서 "왜 여름이 점점 더워질까?" 궁금해하던 호기심 많은 어린이였어요. 동네 나무 이름을 하나씩 알아가는 것도 참 좋아했답니다!',
      },
      {
        question: '이 직업을 꿈꾸는 친구들에게 추천하는 아침 습관은요?',
        answer:
          '환경이나 과학 신문 기사를 짧게 읽고 "우리 학교라면 어떻게 바꿀 수 있을까?" 상상해 보세요. 작은 관심이 지구를 구하는 큰 힘이 돼요!',
      },
    ],
    recommendedTopic: '환경·경제',
    xpReward: 20,
  },
  {
    id: 'career-writer',
    emoji: '✍️',
    mentorName: '별빛 스토리 작가 멘토',
    title: '웹툰·콘텐츠 스토리 작가',
    field: '문학 · 미디어 창작',
    tagline: '풍부한 어휘와 배경지식으로 독자의 마음을 사로잡는 이야기꾼',
    description:
      '책과 뉴스에서 얻은 다양한 상식에 상상력을 더해, 웹툰·애니메이션·동화 속 매력적인 주인공과 흥미진진한 사건을 글로 쓰는 직업이에요.',
    dailyTasks: [
      '이야기 소재가 될 역사·과학·사회 상식 취재하기',
      '개성 넘치는 캐릭터와 사건 줄거리 짜기',
      '독자가 푹 빠질 수 있는 생생한 대사 쓰기',
    ],
    keySkills: ['풍부한 어휘력', '공감하는 마음', '다양한 분야 독서'],
    relatedSubjects: ['국어', '사회', '미술'],
    interview: [
      {
        question: '재미있는 이야기 아이디어는 어디서 얻으시나요?',
        answer:
          '소설만 읽지 않고 과학 상식이나 옛날 역사 이야기도 골고루 읽어요! 서로 다른 지식이 만날 때 세상에 없던 신기한 판타지 세계가 탄생하거든요.',
      },
      {
        question: '작가가 되려면 지금부터 무엇을 해 보면 좋을까요?',
        answer:
          '오늘 읽은 글에서 마음에 드는 멋진 단어나 비유 표현을 하나 골라 내 문장으로 바꿔 써 보세요!',
      },
    ],
    recommendedTopic: '문학·인문',
    xpReward: 20,
  },
  {
    id: 'career-datascientist',
    emoji: '📊',
    mentorName: '톡톡 데이터 연구원 멘토',
    title: '데이터 사이언티스트',
    field: '수학 · AI 기술',
    tagline: '숫자와 기록 속에 숨어 있는 규칙과 미래 힌트를 찾는 탐정',
    description:
      '사람들의 독서 기록, 날씨, 버스 이동량 같은 수많은 데이터를 분석해서 더 편리한 서비스나 맞춤형 AI 추천 시스템을 설계하는 직업이에요.',
    dailyTasks: [
      '모아진 데이터에서 숨은 규칙과 패턴 찾아내기',
      '학생 수준에 딱 맞는 학습 추천 알고리즘 만들기',
      '어려운 숫자를 한눈에 보이는 멋진 그래프로 바꾸기',
    ],
    keySkills: ['논리적 생각 힘', '규칙 찾기', '질문하는 습관'],
    relatedSubjects: ['수학', '정보(SW)', '사회'],
    interview: [
      {
        question: '수학만 잘하면 데이터 사이언티스트가 될 수 있나요?',
        answer:
          '의외로 "글을 정확히 읽고 질문을 만드는 문해력"이 정말 중요해요! 사람들이 진짜로 불편해하는 문제가 무엇인지 이해해야 올바른 데이터를 찾을 수 있거든요.',
      },
      {
        question: '쏙독 앱에도 데이터 기술이 들어 있나요?',
        answer:
          '맞아요! 여러분이 읽은 글과 퀴즈 결과를 모아 딱 맞는 다음 글을 추천해 주는 것도 데이터 사이언스의 멋진 활용이랍니다.',
      },
    ],
    recommendedTopic: '과학·기술',
    xpReward: 20,
  },
  {
    id: 'career-curator',
    emoji: '🖼️',
    mentorName: '다온 미술관 학예사 멘토',
    title: '미술관 큐레이터 (학예연구사)',
    field: '예술 · 문화 기획',
    tagline: '그림과 유물에 담긴 이야기를 발굴해 관람객에게 들려주는 전시 기획자',
    description:
      '박물관이나 미술관에서 소중한 작품을 연구하고, 어린이와 어른 모두가 쉽고 재미있게 감상할 수 있도록 전시회와 해설을 기획하는 직업이에요.',
    dailyTasks: [
      '화가의 삶과 그림 기법(점묘법, 민화 등) 연구하기',
      '어린이 눈높이에 맞는 재미있는 전시 해설 쓰기',
      '주제에 어울리는 작품들을 모아 전시실 꾸미기',
    ],
    keySkills: ['예술 감수성', '배경지식 연결하기', '친절한 설명력'],
    relatedSubjects: ['미술', '국어', '역사'],
    interview: [
      {
        question: '그림을 잘 그리지 못해도 큐레이터가 될 수 있나요?',
        answer:
          '그럼요! 직접 그리는 손재주보다 작품 속에 숨은 역사·과학 이야기를 찾아내어 다른 사람에게 재미있게 들려주는 힘을 더 많이 쓴답니다.',
      },
      {
        question: '미술관이 어렵게 느껴지는 친구들에게 팁을 주신다면요?',
        answer:
          '모든 작품을 다 보려 하지 말고, 오늘 내 마음에 쏙 들어온 그림 딱 한 점을 골라 "화가의 기분은 어땠을까?" 상상해 보세요!',
      },
    ],
    recommendedTopic: '예술·문화',
    xpReward: 20,
  },
];

// 5. 십자말풀이 (Crossword) 데이터 - 배운 어휘/상식 출처 힌트 포함
export const SAMPLE_CROSSWORDS: CrosswordPuzzle[] = [
  {
    id: 'cw-1',
    title: '오늘 배운 어휘·상식 십자말풀이 #1',
    description: '지문과 상식 코너에서 만난 핵심 단어로 빈칸을 채워 보세요!',
    rows: 5,
    cols: 5,
    xpReward: 25,
    clues: [
      {
        number: 1,
        direction: 'across',
        row: 0,
        col: 0,
        answer: '기회비용',
        clue: '하나를 선택했을 때 포기해야 하는 다른 선택 중 가장 큰 가치',
        category: '사회·경제',
        sourceHint: '사회 상식 코너에서 배웠어요!',
      },
      {
        number: 2,
        direction: 'down',
        row: 0,
        col: 2,
        answer: '비판적',
        clue: '알고리즘 추천만 믿지 않고 스스로 따져 보며 읽는 태도 (○○○ 읽기)',
        category: '문해력',
        sourceHint: '알고리즘 지문에서 배웠어요!',
      },
      {
        number: 3,
        direction: 'down',
        row: 0,
        col: 1,
        answer: '회화',
        clue: '물감과 붓 등으로 평면에 그림을 그리는 미술 분야',
        category: '예술',
        sourceHint: '쇠라의 점묘법 지문에서 배웠어요!',
      },
      {
        number: 4,
        direction: 'across',
        row: 2,
        col: 0,
        answer: '창의적',
        clue: '남의 것을 그대로 따라 하지 않고 새롭고 독창적으로 생각하는 모습',
        category: '어휘',
        sourceHint: 'AI 그림 토론에서 배웠어요!',
      },
      {
        number: 5,
        direction: 'down',
        row: 2,
        col: 0,
        answer: '창작물',
        clue: '작가나 예술가가 새롭게 만들어 낸 글, 그림, 음악 같은 작품',
        category: '토론·윤리',
        sourceHint: 'AI 그림 토론에서 배웠어요!',
      },
      {
        number: 6,
        direction: 'across',
        row: 4,
        col: 0,
        answer: '물감',
        clue: '팔레트 위에 짜서 그림에 색을 칠할 때 쓰는 재료',
        category: '예술',
        sourceHint: '쇠라의 점묘법 지문에서 배웠어요!',
      },
    ],
  },
  {
    id: 'cw-2',
    title: '과학·자연 쏙독 십자말풀이 #2',
    description: '열섬 현상 지문과 과학 상식에서 배운 단어를 떠올려 보세요!',
    rows: 5,
    cols: 5,
    xpReward: 25,
    clues: [
      {
        number: 1,
        direction: 'across',
        row: 0,
        col: 0,
        answer: '열섬현상',
        clue: '도시 중심부의 기온이 주변 숲이나 농촌보다 섬처럼 유독 높은 현상',
        category: '환경·과학',
        sourceHint: '초록 지붕 지문에서 배웠어요!',
      },
      {
        number: 2,
        direction: 'down',
        row: 0,
        col: 0,
        answer: '열기',
        clue: '여름날 아스팔트 도로 위에서 후끈하게 올라오는 뜨거운 기운',
        category: '어휘',
        sourceHint: '초록 지붕 지문에서 배웠어요!',
      },
      {
        number: 3,
        direction: 'down',
        row: 0,
        col: 3,
        answer: '상식',
        clue: '사람들이 보통 알고 있거나 알아 두면 좋은 기본 지식',
        category: '교과',
        sourceHint: '교과 상식 코너 단어예요!',
      },
      {
        number: 4,
        direction: 'across',
        row: 1,
        col: 3,
        answer: '식물',
        clue: '옥상에 심어 증산 작용으로 도시 온도를 낮춰 주는 초록 생명체',
        category: '과학',
        sourceHint: '초록 지붕 지문에서 배웠어요!',
      },
      {
        number: 5,
        direction: 'down',
        row: 1,
        col: 4,
        answer: '물총새',
        clue: '고속열차의 뾰족한 앞모양을 만들 때 부리를 본뜬 새',
        category: '융합 과학',
        sourceHint: '생체 모방 상식에서 배웠어요!',
      },
      {
        number: 6,
        direction: 'down',
        row: 2,
        col: 0,
        answer: '증산',
        clue: '식물 잎을 통해 수분이 수증기로 날아가는 ○○ 작용',
        category: '과학',
        sourceHint: '초록 지붕 지문 한자어예요!',
      },
      {
        number: 7,
        direction: 'across',
        row: 3,
        col: 0,
        answer: '산란',
        clue: '낮에 파란 빛이 공기 알갱이와 부딪혀 사방으로 흩어지는 현상',
        category: '과학',
        sourceHint: '하늘색 과학 상식에서 배웠어요!',
      },
    ],
  },
];
