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

// 1. 수준별 지문 + 어휘/한자어/비유 + 다유형 퀴즈 데이터
export const SAMPLE_PASSAGES: ReadingPassage[] = [
  {
    id: 'passage-science-1',
    title: '도시의 열섬 현상을 식히는 초록 지붕',
    subtitle: '옥상 정원이 우리 동네 기온을 낮추는 과학적 원리',
    genre: '신문 기사',
    category: '환경·경제',
    difficulty: '5학년(표준)',
    estimatedMinutes: 5,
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
        meaning: '도시의 기온이 주변 지역보다 섬처럼 유독 높아지는 현상',
        example: '여름철 빌딩이 밀집한 도심에서는 열섬 현상이 뚜렷하게 나타난다.',
      },
      {
        word: '흡수',
        type: '한자어',
        hanja: '吸收',
        hanjaMeaning: '마실 흡(吸) + 거둘 수(收)',
        meaning: '기체나 액체, 빛, 열 따위를 빨아들이는 것',
        example: '검은색 옷은 흰색 옷보다 햇빛을 더 많이 흡수한다.',
      },
      {
        word: '증산 작용',
        type: '한자어',
        hanja: '蒸散作用',
        hanjaMeaning: '찔 증(蒸) + 흩어질 산(散)',
        meaning: '식물 잎의 기공을 통해 물이 수증기 형태로 공기 중으로 날아가는 현상',
        example: '나무가 많은 숲이 시원한 이유는 활발한 증산 작용 덕분이다.',
      },
      {
        word: '숨통을 틔워 주는 셈',
        type: '비유',
        meaning: '답답하고 힘든 상황을 시원하고 여유롭게 해결해 준다는 비유적 표현',
        example: '동네에 작은 공원이 생기자 주민들의 숨통이 트였다.',
      },
    ],
    quizzes: [
      {
        id: 'q-sci-1',
        type: 'choice',
        question: '글에서 설명한 "열섬 현상"이 일어나는 주된 이유로 알맞지 않은 것은 무엇인가요?',
        options: [
          '콘크리트와 아스팔트가 열기를 오래 품고 있기 때문',
          '자동차와 에어컨에서 인공 열기가 나오기 때문',
          '도시 건물 옥상에 식물을 너무 많이 심었기 때문',
          '주변 숲이나 농촌보다 녹지 공간이 부족하기 때문',
        ],
        correctAnswer: '도시 건물 옥상에 식물을 너무 많이 심었기 때문',
        explanation: '옥상에 식물을 심는 것(옥상 녹화)은 열섬 현상을 완화하는 해결 방법입니다.',
      },
      {
        id: 'q-sci-2',
        type: 'ox',
        question: '식물이 잎을 통해 수분을 내보내는 증산 작용은 주변 공기의 열기를 빼앗아 온도를 낮춘다.',
        correctAnswer: 'O',
        explanation: '물이 수증기로 변하면서 주변의 열을 흡수하기 때문에 공기가 시원해집니다.',
      },
      {
        id: 'q-sci-3',
        type: 'short',
        question: '건물 옥상에 흙을 덮고 식물을 심어 도심 온도를 낮추는 방법을 글에서 무엇이라고 했나요? (네 글자)',
        correctAnswer: '옥상 녹화',
        explanation: '본문 세 번째 문단에서 건물 옥상에 식물을 심는 방법을 "옥상 녹화"라고 설명했습니다.',
      },
    ],
  },
  {
    id: 'passage-literature-1',
    title: '할머니의 오래된 나무 도마',
    subtitle: '사물의 흔적 속에 담긴 시간과 마음 읽기',
    genre: '소설·문학',
    category: '문학·인문',
    difficulty: '4학년(기초)',
    estimatedMinutes: 5,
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
        meaning: '거절하거나 말릴 때 손을 펴서 내젓는 몸짓',
        example: '친구가 선물을 주려 하자 민수는 고맙지만 괜찮다며 손사래를 쳤다.',
      },
      {
        word: '세월의 나이테처럼',
        type: '비유',
        meaning: '나무에 해마다 나이테가 생기듯, 오랜 시간이 지나며 자연스럽게 쌓인 흔적을 비유한 표현',
        example: '할아버지의 손 주름은 세월의 나이테처럼 깊었다.',
      },
      {
        word: '정성',
        type: '한자어',
        hanja: '精誠',
        hanjaMeaning: '정밀할 정(精) + 참 성(誠)',
        meaning: '온갖 힘을 다하려는 참되고 성실한 마음',
        example: '정성을 담아 쓴 손편지는 받는 사람에게 큰 감동을 준다.',
      },
    ],
    quizzes: [
      {
        id: 'q-lit-1',
        type: 'choice',
        question: '할머니가 새 도마를 사지 않고 오래된 도마를 계속 쓰시는 이유는 무엇인가요?',
        options: [
          '새 도마가 너무 무거워서 들기 어렵기 때문',
          '도마의 칼자국에 가족들과 함께한 추억과 정성이 담겨 있기 때문',
          '나무 도마가 플라스틱 도마보다 훨씬 비싸기 때문',
          '요리를 자주 하지 않아 도마가 필요 없기 때문',
        ],
        correctAnswer: '도마의 칼자국에 가족들과 함께한 추억과 정성이 담겨 있기 때문',
        explanation: '할머니는 도마의 칼자국을 식구들이 건강하게 밥을 먹었다는 소중한 기록으로 여기십니다.',
      },
      {
        id: 'q-lit-2',
        type: 'ox',
        question: '"나는" 처음부터 할머니의 낡은 도마를 보물 지도처럼 소중하게 생각했다.',
        correctAnswer: 'X',
        explanation: '처음에는 울퉁불퉁하다고 생각했지만, 할머니의 말씀을 들은 뒤에야 보물 지도처럼 보이기 시작했습니다.',
      },
      {
        id: 'q-lit-3',
        type: 'short',
        question: '거절하거나 말릴 때 손을 내젓는 몸짓을 뜻하는 우리말은 무엇인가요?',
        correctAnswer: '손사래',
        explanation: '첫 번째 문단에 나온 "손사래"는 손을 펴서 내젓는 몸짓을 뜻합니다.',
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
    estimatedMinutes: 6,
    xpReward: 35,
    paragraphs: [
      '영상 플랫폼에서 우주에 관한 영상을 하나 보고 나면, 다음 화면에는 신기하게도 우주 관련 영상이 줄줄이 추천됩니다. 이는 사용자의 시청 기록을 분석해 취향에 맞는 콘텐츠를 띄워 주는 추천 알고리즘 덕분입니다.',
      '추천 알고리즘은 원하는 정보를 빠르게 찾게 해 주어 매우 편리합니다. 하지만 내가 좋아하는 주제나 이미 믿고 있는 생각과 비슷한 영상만 계속 보게 되면, 마치 거품 속에 갇힌 것처럼 다른 관점의 정보를 접하기 어려워집니다.',
      '특히 자신의 기존 생각과 일치하는 정보만 골라 믿고, 반대되는 근거는 무시하려는 경향을 확증 편향이라고 합니다. 알고리즘이 계속 비슷한 주장만 보여 주면 이러한 편향이 더 깊어질 수 있습니다.',
      '따라서 디지털 시대의 독자는 화면에 뜨는 추천 목록을 수동적으로 따라가기보다, 스스로 다양한 출처의 글을 찾아보고 "반대쪽에서는 어떻게 생각할까?"라고 질문하는 비판적 읽기 습관을 길러야 합니다.',
    ],
    vocabList: [
      {
        word: '알고리즘',
        type: '어휘',
        meaning: '어떤 문제를 해결하기 위해 정해진 절차나 규칙을 순서대로 모아 놓은 것',
        example: '검색 엔진의 알고리즘은 입력한 단어와 가장 관련이 높은 문서를 찾아 준다.',
      },
      {
        word: '확증 편향',
        type: '한자어',
        hanja: '確證偏向',
        hanjaMeaning: '굳을 확(確) + 증거 증(證) + 치우칠 편(偏) + 향할 향(向)',
        meaning: '자신의 신념이나 생각과 일치하는 정보만 받아들이고, 다른 정보는 외면하는 성향',
        example: '확증 편향에 빠지지 않으려면 여러 신문의 기사를 비교해 읽어야 한다.',
      },
      {
        word: '거품 속에 갇힌 것처럼',
        type: '비유',
        meaning: '바깥세상의 다양한 의견을 보지 못하고 자기가 보고 싶은 정보 속에만 머무는 상태를 비유한 표현',
        example: '편향된 정보만 보면 필터 버블이라는 거품 속에 갇히기 쉽다.',
      },
    ],
    quizzes: [
      {
        id: 'q-soc-1',
        type: 'choice',
        question: '추천 알고리즘의 문제점으로 글에서 지적한 내용은 무엇인가요?',
        options: [
          '영상의 화질이 점점 나빠진다.',
          '비슷한 관점의 정보만 접해 다른 생각을 이해하기 어려워진다.',
          '인터넷 요금이 평소보다 두 배로 많이 나온다.',
          '원하는 영상을 전혀 찾을 수 없게 된다.',
        ],
        correctAnswer: '비슷한 관점의 정보만 접해 다른 생각을 이해하기 어려워진다.',
        explanation: '알고리즘이 취향에 맞는 정보만 추천하면 다양한 관점을 접하기 어렵고 확증 편향이 깊어질 수 있습니다.',
      },
      {
        id: 'q-soc-2',
        type: 'ox',
        question: '자신의 생각과 맞는 정보만 골라 믿는 경향을 "확증 편향"이라고 한다.',
        correctAnswer: 'O',
        explanation: '확증 편향은 기존 신념과 일치하는 정보만 수용하고 반대 근거는 무시하는 경향입니다.',
      },
      {
        id: 'q-soc-3',
        type: 'short',
        question: '추천 목록을 그대로 따라가지 않고 스스로 다양한 관점을 따져 보며 읽는 태도를 글에서는 무엇이라고 했나요? (두 단어, 6글자)',
        correctAnswer: '비판적 읽기',
        explanation: '마지막 문단에서 강조한 "비판적 읽기" 습관이 정답입니다.',
      },
    ],
  },
  {
    id: 'passage-art-1',
    title: '점 하나가 모여 풍경이 되다, 조르주 쇠라의 점묘법',
    subtitle: '미술과 광학 과학이 만난 신인상주의 이야기',
    genre: '교과 융합',
    category: '예술·문화',
    difficulty: '5학년(표준)',
    estimatedMinutes: 5,
    xpReward: 30,
    paragraphs: [
      '그림을 그릴 때 초록색을 만들고 싶다면 팔레트 위에서 노란색과 파란색 물감을 섞는 것이 일반적입니다. 그런데 19세기 프랑스 화가 조르주 쇠라는 물감을 섞지 않고 캔버스에 노란 점과 파란 점을 아주 작게 나란히 찍었습니다.',
      '가까이에서 보면 수많은 색 점들이 어지럽게 흩어져 보이지만, 몇 걸음 뒤로 물러나 바라보면 놀라운 일이 벌어집니다. 우리 눈의 망막이 노란 점과 파란 점의 빛을 자연스럽게 합쳐 선명한 초록색으로 인식하는 것입니다.',
      '이처럼 순수한 색의 작은 점을 촘촘히 찍어 빛의 혼합 효과를 내는 화법을 점묘법이라고 합니다. 쇠라는 당시 최신 물리학과 색채학 이론을 연구해 그림에 적용한 과학자 같은 화가였습니다.',
      '그의 대표작인 <그랑드 자트 섬의 일요일 오후>는 무려 2년 동안 수백만 개의 점을 찍어 완성한 작품으로, 오늘날 컴퓨터 모니터가 빨강·초록·파랑의 작은 점(픽셀)으로 색을 표현하는 원리와도 닮아 있습니다.',
    ],
    vocabList: [
      {
        word: '점묘법',
        type: '한자어',
        hanja: '點描法',
        hanjaMeaning: '점 점(點) + 그릴 묘(描) + 법 법(法)',
        meaning: '물감을 섞지 않고 원색의 작은 점을 찍어 시각적 혼합 효과를 내는 회화 기법',
        example: '쇠라의 점묘법은 멀리서 볼 때 색이 더욱 맑고 생생하게 보인다.',
      },
      {
        word: '망막',
        type: '어휘',
        meaning: '눈의 안쪽 가장 뒤에 있어 빛을 감지하고 뇌로 신호를 보내는 신경 막',
        example: '빛이 망막에 닿아야 우리는 사물의 색과 모양을 볼 수 있다.',
      },
      {
        word: '과학자 같은 화가',
        type: '비유',
        meaning: '단순히 느낌으로만 그리지 않고 빛과 색의 원리를 연구하며 작업한 쇠라의 특징을 비유한 표현',
        example: '쇠라는 색채 이론을 꼼꼼히 계산한 과학자 같은 화가였다.',
      },
    ],
    quizzes: [
      {
        id: 'q-art-1',
        type: 'choice',
        question: '쇠라가 팔레트에서 물감을 섞지 않고 작은 점을 나란히 찍은 이유는 무엇인가요?',
        options: [
          '붓이 망가져서 선을 그릴 수 없었기 때문',
          '물감을 아껴 쓰기 위해 조금씩만 찍었기 때문',
          '우리 눈이 멀리서 볼 때 빛을 합쳐 더 선명한 색으로 느끼게 하기 위해',
          '그림을 하루 만에 빠르게 완성하기 위해',
        ],
        correctAnswer: '우리 눈이 멀리서 볼 때 빛을 합쳐 더 선명한 색으로 느끼게 하기 위해',
        explanation: '점묘법은 망막에서 색의 빛이 혼합되는 원리를 이용해 맑고 생생한 색감을 만듭니다.',
      },
      {
        id: 'q-art-2',
        type: 'ox',
        question: '점묘법의 원리는 오늘날 컴퓨터 모니터의 픽셀이 색을 표현하는 원리와 닮아 있다.',
        correctAnswer: 'O',
        explanation: '모니터도 작은 RGB 점(픽셀)의 빛을 우리 눈이 합쳐 다양한 색으로 인식하는 원리를 사용합니다.',
      },
      {
        id: 'q-art-3',
        type: 'short',
        question: '작은 색 점을 촘촘히 찍어 그림을 그리는 쇠라의 화법을 무엇이라고 하나요? (세 글자)',
        correctAnswer: '점묘법',
        explanation: '점(點)을 찍어 그리는(描) 방법(法)인 "점묘법"입니다.',
      },
    ],
  },
];

// 2. 교과 연계 상식 코너 데이터
export const SAMPLE_TRIVIA: TriviaCard[] = [
  {
    id: 'trivia-science-1',
    subject: '과학',
    title: '왜 하늘은 파랗고 노을은 붉을까?',
    summary: '빛의 파장과 산란 현상으로 이해하는 하늘의 색깔 비밀',
    detail:
      '햇빛에는 무지개처럼 여러 색이 섞여 있습니다. 파란색 빛은 파장이 짧아 대기 중 공기 분자와 부딪혀 사방으로 잘 흩어지기(산란) 때문에 낮에는 하늘이 파랗게 보입니다. 반면 해 질 녘에는 햇빛이 대기를 더 길게 통과하므로 파란 빛은 이미 흩어지고, 파장이 긴 붉은 빛이 우리 눈까지 도달해 노을이 붉게 보입니다.',
    funFact: '달에는 대기가 거의 없어서 낮에도 하늘이 새까맣게 보인답니다!',
    checkQuestion: '낮에 하늘이 파랗게 보이는 주된 이유는 파란 빛이 공기 중에서 잘 무엇되기 때문인가요?',
    checkOptions: ['흡수', '산란(흩어짐)', '냉각'],
    checkAnswer: '산란(흩어짐)',
    checkExplanation: '파장이 짧은 파란 빛은 공기 분자에 부딪혀 사방으로 산란되기 때문에 하늘이 파랗게 보입니다.',
    xpReward: 15,
  },
  {
    id: 'trivia-society-1',
    subject: '사회',
    title: '돈을 쓰기 전에 꼭 따져야 할 "기회비용"',
    summary: '하나를 선택했을 때 포기해야 하는 다른 선택의 가치',
    detail:
      '용돈 5,000원으로 좋아하는 만화책을 사면, 같은 돈으로 사 먹을 수 있었던 맛있는 떡볶이는 포기해야 합니다. 이처럼 여러 선택지 중 하나를 골랐을 때 포기한 것들 가운데 가장 가치가 큰 것을 경제학에서는 "기회비용"이라고 부릅니다.',
    funFact: '시간도 기회비용이 있어요! 게임 1시간을 하면 책 1시간 읽을 기회를 포기한 셈이죠.',
    checkQuestion: '선택을 할 때 포기한 대안 중 가장 가치가 큰 것을 무엇이라고 하나요?',
    checkOptions: ['기회비용', '부가가치', '저축이자'],
    checkAnswer: '기회비용',
    checkExplanation: '무언가를 선택함으로써 포기하게 되는 가장 큰 가치를 기회비용이라고 합니다.',
    xpReward: 15,
  },
  {
    id: 'trivia-art-1',
    subject: '예술',
    title: '조선 시대 백성이 그림으로 그린 행복, "민화"',
    summary: '까치와 호랑이, 책가도에 담긴 소망 이야기',
    detail:
      '조선 후기에 유행한 민화는 전문 화가가 아닌 서민들이 생활 공간을 꾸미고 복을 빌기 위해 그린 그림입니다. 해학적인 호랑이와 반가운 소식을 전하는 까치를 그린 "작호도", 책과 문방구를 그려 학업 성취를 바란 "책가도"가 대표적입니다.',
    funFact: '민화 속 호랑이는 무섭기보다 익살스럽고 친근한 표정을 짓고 있는 경우가 많아요.',
    checkQuestion: '학업 성취와 지혜를 바라며 책과 문방구를 그린 조선 시대 민화는 무엇인가요?',
    checkOptions: ['책가도', '산수화', '풍속화'],
    checkAnswer: '책가도',
    checkExplanation: '책과 선비의 물건을 그린 그림은 "책가도(또는 책거리)"라고 합니다.',
    xpReward: 15,
  },
  {
    id: 'trivia-fusion-1',
    subject: '융합',
    title: '건축가가 자연을 베끼다, "생체 모방 기술"',
    summary: '흰개미 집에서 배운 에어컨 없는 시원한 빌딩',
    detail:
      '아프리카 짐바브웨의 이스트게이트 빌딩은 에어컨 없이도 실내가 시원합니다. 건축가가 뜨거운 사막에서도 흙집 내부 온도를 일정하게 유지하는 흰개미 집의 환기 구멍 구조를 본떠 건물을 설계했기 때문입니다. 이를 자연의 원리를 기술에 적용하는 생체 모방 기술이라고 합니다.',
    funFact: '고속열차의 뾰족한 앞부분도 물총새의 부리 모양을 본떠 소음을 줄였어요!',
    checkQuestion: '자연의 생물 구조나 원리를 본떠 기술과 건축에 활용하는 것을 무엇이라고 하나요?',
    checkOptions: ['생체 모방 기술', '유전자 변형', '인공 광합성'],
    checkAnswer: '생체 모방 기술',
    checkExplanation: '생물의 특징을 모방하여 문제를 해결하는 기술을 생체 모방 기술(Biomimicry)이라고 합니다.',
    xpReward: 15,
  },
];

// 3. 토론 거리 데이터
export const SAMPLE_DEBATES: DebateTopic[] = [
  {
    id: 'debate-smartphone',
    title: '초등학생의 스마트폰 사용 시간, 학교와 가정이 규칙으로 정해야 할까?',
    category: '디지털 시민성',
    background:
      '스마트폰은 학습 자료 검색과 친구들과의 연락에 편리하지만, 늦은 밤까지 영상을 보느라 수면이 부족해지거나 아침 독서 집중력이 떨어지는 문제도 발생하고 있습니다.',
    proPoints: [
      '시력과 수면 건강을 지키고, 스스로 절제하는 습관을 기를 수 있어요.',
      '아침 독서나 가족과의 대화 시간을 확보하는 데 도움이 돼요.',
    ],
    conPoints: [
      '정해진 규칙보다 학생 스스로 계획을 세우고 책임지는 연습이 더 중요해요.',
      '학습이나 긴급 연락 등 꼭 필요한 순간에 불편함이 생길 수 있어요.',
    ],
    initialProCount: 18,
    initialConCount: 11,
  },
  {
    id: 'debate-ai-art',
    title: '인공지능(AI)이 만든 그림이나 글도 작가의 "창작물"로 인정해야 할까?',
    category: '과학·예술 윤리',
    background:
      '명령어(프롬프트)만 입력하면 몇 초 만에 멋진 그림과 동화를 만들어 주는 생성형 AI가 등장했습니다. 이 작품들을 사람이 직접 만든 작품과 똑같이 대회나 저작권으로 인정할지 의견이 나뉩니다.',
    proPoints: [
      'AI에게 어떤 아이디어를 줄지 고민하고 다듬는 과정도 사람의 창의력이에요.',
      '새로운 도구를 활용해 더 많은 사람이 예술을 표현할 수 있어요.',
    ],
    conPoints: [
      'AI는 기존 작가들의 작품을 학습해 조합할 뿐, 진정한 노력과 감정이 없어요.',
      '직접 오랜 시간 땀 흘려 그린 작가들의 권리가 침해될 수 있어요.',
    ],
    initialProCount: 14,
    initialConCount: 19,
  },
  {
    id: 'debate-veggie-lunch',
    title: '환경 보호를 위해 학교 급식에 "주 1회 채식 급식"을 운영해야 할까?',
    category: '환경·생활',
    background:
      '축산업에서 발생하는 온실가스를 줄이고 기후 위기에 대응하기 위해 일부 학교에서는 일주일에 하루를 채식 위주 식단으로 운영하는 시도를 하고 있습니다.',
    proPoints: [
      '지구 온난화를 막는 실천을 학교에서부터 자연스럽게 배울 수 있어요.',
      '평소 잘 먹지 않던 채소와 균형 잡힌 식습관을 기르는 기회가 돼요.',
    ],
    conPoints: [
      '성장기 학생들의 입맛과 영양 균형을 위해 고기 반찬도 꼭 필요해요.',
      '맛이 없으면 오히려 음식물 쓰레기가 늘어날 수 있어요.',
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
    content: '저녁 9시 이후에는 거실에 두기로 가족과 약속했더니 아침에 훨씬 개운하게 일어나서 책을 읽을 수 있었어요.',
    createdAt: '2026-11-23 08:40',
  },
  {
    id: 'cmt-2',
    topicId: 'debate-smartphone',
    authorName: '김민준(5학년)',
    stance: '반대',
    content: '강제로 못 쓰게 하면 더 몰래 쓰고 싶어져요. 스스로 목표 시간을 정해 지키는 연습이 좋다고 생각해요.',
    createdAt: '2026-11-23 09:10',
  },
  {
    id: 'cmt-3',
    topicId: 'debate-ai-art',
    authorName: '박지호(4학년)',
    stance: '반대',
    content: '사람이 며칠 동안 정성껏 그린 그림과 컴퓨터가 몇 초 만에 만든 그림이 같은 상을 받으면 억울할 것 같아요.',
    createdAt: '2026-11-22 16:20',
  },
];

// 4. 진로 및 직업 탐구 데이터
export const SAMPLE_CAREERS: CareerProfile[] = [
  {
    id: 'career-climate',
    title: '기후위기 대응 전문가',
    field: '환경 · 지구과학',
    tagline: '지구의 온도를 지키고 지속 가능한 도시를 설계하는 해결사',
    description:
      '지구 온난화와 이상 기후 원인을 분석하고, 탄소 배출을 줄이는 친환경 에너지 정책이나 도시 녹화 프로젝트를 기획하는 직업입니다.',
    dailyTasks: [
      '지역별 기온·탄소 배출 데이터 분석하기',
      '학교나 도시의 에너지 절약·녹지 확대 방안 제안하기',
      '어린이와 시민을 위한 환경 교육 캠페인 만들기',
    ],
    keySkills: ['과학적 탐구력', '데이터 해석 능력', '설득력 있는 글쓰기'],
    relatedSubjects: ['과학', '사회', '실과'],
    recommendedTopic: '환경·경제',
    xpReward: 20,
  },
  {
    id: 'career-writer',
    title: '웹툰·콘텐츠 스토리 작가',
    field: '문학 · 미디어 창작',
    tagline: '상상력과 인문 지식을 엮어 독자의 마음을 움직이는 이야기꾼',
    description:
      '다양한 책과 뉴스에서 얻은 배경지식을 바탕으로 매력적인 캐릭터와 흥미진진한 사건을 구상해 웹툰, 드라마, 동화의 대본을 씁니다.',
    dailyTasks: [
      '이야기의 배경이 될 역사·과학·사회 자료 조사하기',
      '등장인물의 성격과 갈등 구조 설계하기',
      '독자가 몰입할 수 있는 생생한 대사와 장면 구성하기',
    ],
    keySkills: ['어휘력과 표현력', '공감 능력', '꾸준한 독서 습관'],
    relatedSubjects: ['국어', '사회', '미술'],
    recommendedTopic: '문학·인문',
    xpReward: 20,
  },
  {
    id: 'career-datascientist',
    title: '데이터 사이언티스트',
    field: '수학 · AI 기술',
    tagline: '수많은 숫자 속에서 숨은 규칙과 미래의 힌트를 찾아내는 탐정',
    description:
      '사람들의 생활 속 데이터(독서 기록, 날씨, 교통량 등)를 모아 분석하고, 더 편리한 서비스나 정확한 예측 모델을 만듭니다.',
    dailyTasks: [
      '수집된 데이터에서 오류를 정리하고 패턴 찾기',
      '학생이나 사용자에게 알맞은 추천 알고리즘 설계하기',
      '복잡한 결과를 한눈에 이해할 수 있는 그래프로 시각화하기',
    ],
    keySkills: ['논리적 사고력', '수학·통계 기초', '문제 정의 능력'],
    relatedSubjects: ['수학', '정보(SW)', '사회'],
    recommendedTopic: '과학·기술',
    xpReward: 20,
  },
  {
    id: 'career-curator',
    title: '미술관 큐레이터 (학예연구사)',
    field: '예술 · 문화 기획',
    tagline: '예술 작품에 담긴 이야기를 발굴해 관객과 연결하는 전시 기획자',
    description:
      '박물관이나 미술관에서 작품을 안전하게 보존·연구하고, 관람객이 재미있게 이해할 수 있도록 전시 주제와 해설을 기획합니다.',
    dailyTasks: [
      '작품의 시대적 배경과 화가의 기법 연구하기',
      '어린이 눈높이에 맞는 전시 안내문과 체험 활동 만들기',
      '국내외 미술관과 협력해 특별 전시 준비하기',
    ],
    keySkills: ['예술 감수성', '자료 조사 능력', '소통 및 기획력'],
    relatedSubjects: ['미술', '국어', '역사'],
    recommendedTopic: '예술·문화',
    xpReward: 20,
  },
];

// 5. 십자말풀이 (Crossword) 데이터 - 모든 교차 글자가 정확히 일치하도록 설계
export const SAMPLE_CROSSWORDS: CrosswordPuzzle[] = [
  {
    id: 'cw-1',
    title: '쏙독 어휘·상식 십자말풀이 #1',
    description: '오늘 읽은 지문과 상식 코너의 핵심 어휘를 떠올리며 빈칸을 채워 보세요!',
    rows: 5,
    cols: 5,
    xpReward: 25,
    clues: [
      // 가로 1: (0,0) ~ (0,2) = 기 회 비 용 -> wait let's check intersections carefully!
      // Let's verify exact 5x5 grid intersections:
      // Row 0: 기 호 ㅣ? Wait: let's build a verified 5x5 grid:
      // (0,0) 열, (0,1) 섬, (0,2) 현, (0,3) 상  -> 가로1: 열섬현상 (4글자)
      // (0,1) 섬 -> 세로2: (0,1) 섬, (1,1) 유? No, let's use simple crisp 2~4글자 Korean words!
      // Let's map out:
      // Row 0: [과][학][자][ ][ ]  -> 가로1: 과학자 (0,0~0,2)
      // Col 0: [과][정][ ][ ][ ] -> maybe 3글자:
      // Let's design carefully:
      // (0,0)=기 (0,1)=회 (0,2)=비 (0,3)=용  -> 가로1: 기회비용 (0,0)
      // (0,2)=비 (1,2)=판 (2,2)=적          -> 세로2: 비판적 (0,2)
      // (2,1)=성 (2,2)=적 (2,3)=표          -> 가로3: 성적표 (2,1) -> wait '적' matches (2,2)!
      // (1,0)=생 (1,1)=태 (1,2)=판? No.
      // Let's check:
      // (0,0)=기 (0,1)=회 (0,2)=비 (0,3)=용  (기회비용)
      // (0,2)=비 (1,2)=판 (2,2)=적          (비판적)
      // (2,0)=창 (2,1)=의 (2,2)=적          (창의적) -> '적' at (2,2)!
      // (2,0)=창 (3,0)=작 (4,0)=물          (창작물) -> '창' at (2,0)!
      // (4,0)=물 (4,1)=감                   (물감)   -> '물' at (4,0)!
      // (1,4)=점 (2,4)=묘 (3,4)=법          (점묘법) -> separate or connected:
      // Let's connect (3,0)=작 (3,1)=호 (3,2)=도! -> 작호도 (민화 까치와 호랑이 그림!)
      // Check (3,2)=도 -> (2,2)=적, (3,2)=도 -> no, let's check (2,2)=적, (3,2)=호? No.
      // Let's do:
      // (0,0)=기 (0,1)=회 (0,2)=비 (0,3)=용  [가로1: 기회비용]
      // (0,2)=비 (1,2)=판 (2,2)=적          [세로2: 비판적]
      // (2,0)=창 (2,1)=의 (2,2)=적          [가로3: 창의적]
      // (2,0)=창 (3,0)=작 (4,0)=물          [세로4: 창작물]
      // (4,0)=물 (4,1)=감                   [가로5: 물감]
      // (0,4)=망 (1,4)=막                   [세로6: 망막] -> or connect to (0,3) 용:
      // What about (0,1)=회 -> (1,1)=화? 회화! (0,1)=회, (1,1)=화 -> [세로6: 회화]
      // Every single word is 100% elementary-friendly and from our passages/trivia!
      {
        number: 1,
        direction: 'across',
        row: 0,
        col: 0,
        answer: '기회비용',
        clue: '하나를 선택했을 때 포기해야 하는 다른 선택 중 가장 큰 가치',
        category: '사회·경제',
      },
      {
        number: 2,
        direction: 'down',
        row: 0,
        col: 2,
        answer: '비판적',
        clue: '추천 알고리즘을 그대로 믿지 않고 스스로 따져 보며 읽는 태도 (○○○ 읽기)',
        category: '문해력',
      },
      {
        number: 3,
        direction: 'down',
        row: 0,
        col: 1,
        answer: '회화',
        clue: '물감과 붓 등을 이용해 평면에 그림을 그리는 예술 분야 (점묘법도 이 분야의 기법)',
        category: '예술',
      },
      {
        number: 4,
        direction: 'across',
        row: 2,
        col: 0,
        answer: '창의적',
        clue: '남의 것을 베끼지 않고 새롭고 독창적인 생각을 해내는 모습',
        category: '어휘',
      },
      {
        number: 5,
        direction: 'down',
        row: 2,
        col: 0,
        answer: '창작물',
        clue: '작가나 예술가가 새롭게 만들어 낸 글, 그림, 음악 등의 작품',
        category: '토론·윤리',
      },
      {
        number: 6,
        direction: 'across',
        row: 4,
        col: 0,
        answer: '물감',
        clue: '그림을 그릴 때 색을 내기 위해 쓰는 재료',
        category: '예술',
      },
    ],
  },
  {
    id: 'cw-2',
    title: '쏙독 과학·자연 십자말풀이 #2',
    description: '자연과 과학 지문에 등장한 한자어와 핵심 개념을 맞춰 보세요.',
    rows: 5,
    cols: 5,
    xpReward: 25,
    clues: [
      // Let's verify 5x5 intersections:
      // (0,0)=열 (0,1)=섬 (0,2)=현 (0,3)=상 -> 가로1: 열섬현상
      // (0,0)=열 (1,0)=기                   -> 세로2: 열기
      // (0,3)=상 (1,3)=식                   -> 세로3: 상식
      // (1,3)=식 (1,4)=물                   -> 가로4: 식물 (Wait: (1,3)=식, (1,4)=물)
      // (1,4)=물 (2,4)=감? Let's do (1,4)=물 (2,4)=총 (3,4)=새 -> 물총새!
      // (3,2)=목 (3,3)=표 (3,4)=새? No.
      // Let's connect (3,0)=산 (3,1)=란       -> 가로5: 산란 (하늘이 파란 이유: 빛의 ○○)
      // (2,0)=증 (3,0)=산 -> 세로6: 증산 (식물 잎에서 수분이 날아가는 ○○ 작용)
      // Let's check:
      // (0,0)=열, (1,0)=기 -> wait if (2,0)=증, (3,0)=산, then col 0 has 열, 기, 증, 산 (not overlapping!).
      // (0,0)=열 (0,1)=섬 (0,2)=현 (0,3)=상 [가로1: 열섬현상]
      // (0,0)=열 (1,0)=기                   [세로2: 열기]
      // (0,3)=상 (1,3)=식                   [세로3: 상식]
      // (1,3)=식 (1,4)=물                   [가로4: 식물]
      // (1,4)=물 (2,4)=총 (3,4)=새          [세로5: 물총새]
      // (2,0)=증 (3,0)=산                   [세로6: 증산]
      // (3,0)=산 (3,1)=란                   [가로7: 산란]
      {
        number: 1,
        direction: 'across',
        row: 0,
        col: 0,
        answer: '열섬현상',
        clue: '도시 중심부의 기온이 주변 농촌이나 숲보다 섬처럼 높게 나타나는 현상',
        category: '환경·과학',
      },
      {
        number: 2,
        direction: 'down',
        row: 0,
        col: 0,
        answer: '열기',
        clue: '뜨거운 기운. 여름철 아스팔트 위에서 올라오는 후끈한 기운',
        category: '어휘',
      },
      {
        number: 3,
        direction: 'down',
        row: 0,
        col: 3,
        answer: '상식',
        clue: '일반적으로 누구나 알고 있거나 알아야 하는 기본 지식',
        category: '교과',
      },
      {
        number: 4,
        direction: 'across',
        row: 1,
        col: 3,
        answer: '식물',
        clue: '옥상 녹화에 심어 도시의 온도를 낮추는 초록 생명체',
        category: '과학',
      },
      {
        number: 5,
        direction: 'down',
        row: 1,
        col: 4,
        answer: '물총새',
        clue: '고속열차 앞부분을 설계할 때 부리 모양을 본뜬 새 (생체 모방 기술)',
        category: '융합 과학',
      },
      {
        number: 6,
        direction: 'down',
        row: 2,
        col: 0,
        answer: '증산',
        clue: '식물 잎의 기공을 통해 수분이 수증기로 날아가는 ○○ 작용',
        category: '과학',
      },
      {
        number: 7,
        direction: 'across',
        row: 3,
        col: 0,
        answer: '산란',
        clue: '파란 빛이 공기 분자와 부딪혀 사방으로 흩어지는 현상',
        category: '과학',
      },
    ],
  },
];
