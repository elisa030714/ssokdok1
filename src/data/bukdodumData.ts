import rawBukdodum from './bukdodum_elementary_5_6.json';
import type {
  BukdodumStandardItem,
  CareerProfile,
  CrosswordPuzzle,
  DebateTopic,
  DifficultyLevel,
  QuizQuestion,
  ReadingPassage,
  TopicCategory,
  TriviaCard,
  VocabAnnotation,
} from '../types/ssokdok';

// ========================================================
// 서울특별시교육청 『북돋움』(초등 5~6학년군) JSON 파서 및 보완 데이터 모듈
// - 원본 JSON 경로: src/data/bukdodum_elementary_5_6.json
// - 원본에 없는 어휘·한자어 풀이, 객관식/OX 퀴즈, 십자말풀이 등을 단원 주제에 맞춰 보완
// ========================================================

export const BUKDODUM_META = rawBukdodum.meta;

export const BUKDODUM_CITATION_TEXT = `${rawBukdodum.meta.sourceOrg} 『북돋움』(초등 5~6학년군)`;

// 성취기준 코드 -> 상세 정보 맵 생성
const standardsMap = new Map<string, BukdodumStandardItem>();
for (const [area, list] of Object.entries(rawBukdodum.achievementStandards)) {
  for (const item of list) {
    standardsMap.set(item.code, {
      code: item.code,
      area,
      description: item.description,
    });
  }
}

export function getStandardsByCodes(codes: string[]): BukdodumStandardItem[] {
  return codes.map(
    (code) =>
      standardsMap.get(code) || {
        code,
        area: '북돋움 성취기준',
        description: code,
      }
  );
}

// 단원별 주제 카테고리 및 기본 난이도 매핑
const UNIT_CATEGORY_MAP: Record<
  string,
  {
    category: TopicCategory;
    genre: ReadingPassage['genre'];
    difficulty: DifficultyLevel;
  }
> = {
  'concept-01': { category: '문학·인문', genre: '교과 융합', difficulty: '5학년(표준)' },
  'concept-02': { category: '예술·문화', genre: '교과 융합', difficulty: '5학년(표준)' },
  'concept-03': { category: '환경·경제', genre: '비문학', difficulty: '5학년(표준)' },
  'concept-04': { category: '문학·인문', genre: '소설·문학', difficulty: '4학년(기초)' },
  'concept-05': { category: '사회·시사', genre: '비문학', difficulty: '6학년(심화)' },
  'concept-06': { category: '사회·시사', genre: '신문 기사', difficulty: '6학년(심화)' },
};

// 지문/단계별 보완 어휘·한자어·비유 사전 및 객관식/OX/단답 퀴즈
interface StageSupplement {
  vocabList: VocabAnnotation[];
  quizzes: QuizQuestion[];
}

const STAGE_SUPPLEMENTS: Record<string, StageSupplement> = {
  'concept-01-stage-1': {
    vocabList: [
      {
        word: '지위',
        type: '한자어',
        hanja: '地位',
        hanjaMeaning: '땅 지(地) + 자리 위(位)',
        meaning: '사회나 집단 속에서 개인이 차지하고 있는 자리나 신분을 뜻해요.',
        example: '높은 지위에 있지 않더라도 마음이 즐겁다면 행복할 수 있다.',
      },
      {
        word: '소박하고 자잘한 기쁨',
        type: '어휘',
        meaning: '화려하거나 거창하지 않지만 일상 속에서 잔잔하게 느끼는 작은 즐거움이에요.',
        example: '빨간 머리 앤은 학교 가는 길의 풍경에서 소박하고 자잘한 기쁨을 느꼈다.',
      },
      {
        word: '진주알들이 하나하나 한 줄로 꿰어지듯이',
        type: '비유',
        meaning: '작은 기쁨들이 매일 차곡차곡 이어져 아름다운 행복한 삶을 이룬다는 비유 표현이에요.',
        example: '일상의 작은 행복들이 진주알이 꿰어지듯이 모여 큰 행복이 된다.',
      },
      {
        word: '화목한',
        type: '한자어',
        hanja: '和睦',
        hanjaMeaning: '화할 화(和) + 화목할 목(睦)',
        meaning: '서로 뜻이 맞고 정다워 다툼이 없는 상태를 말해요.',
        example: '어린이 인식 조사에서 행복을 위해 가장 중요한 것으로 화목한 가정이 꼽혔다.',
      },
    ],
    quizzes: [
      {
        id: 'bk-q-01-1-1',
        type: 'choice',
        question: '(가) 글에서 행복을 느끼기 위해 돈이나 높은 지위보다 더 중요하다고 말한 것은 무엇인가요?',
        options: ['비싼 디지털 기기', '즐거운 마음', '유명해지는 것', '혼자만의 비밀'],
        correctAnswer: '즐거운 마음',
        explanation: '(가) 본문에서는 외적인 조건보다 내 마음의 상태인 "즐거운 마음"이 행복의 핵심이라고 설명했어요.',
      },
      {
        id: 'bk-q-01-1-2',
        type: 'ox',
        question: '(나)의 빨간 머리 앤은 엄청나게 멋지고 놀라운 사건이 일어나는 날만 진짜 행복한 날이라고 생각했다.',
        correctAnswer: 'X',
        explanation: '앤은 놀라운 일이 아니라 진주알이 꿰어지듯 소박하고 자잘한 기쁨들이 조용히 이어지는 날들이 진짜 행복한 나날이라고 말했어요.',
      },
      {
        id: 'bk-q-01-1-3',
        type: 'choice',
        question: '(다) 어린이 행복 인식 조사에서 어린이들이 행복해지기 위해 가장 중요하다고 답한 것은 무엇인가요?',
        options: ['화목한 가정', '용돈 인상', '시험 면제', '최신 게임기'],
        correctAnswer: '화목한 가정',
        explanation: '설문에 참여한 어린이의 절반 가까이(48.1%)가 "화목한 가정"을 1위로 꼽았어요.',
      },
    ],
  },
  'concept-01-stage-2': {
    vocabList: [
      {
        word: '관점',
        type: '한자어',
        hanja: '觀點',
        hanjaMeaning: '볼 관(觀) + 점 점(點)',
        meaning: '사물이나 현상을 관찰할 때 그 사람이 보고 생각하는 태도나 방향이에요.',
        example: '같은 그림도 어떤 관점으로 보느냐에 따라 토끼로도, 오리로도 보인다.',
      },
      {
        word: '재발',
        type: '한자어',
        hanja: '再發',
        hanjaMeaning: '두 재(再) + 필 발(發)',
        meaning: '나았던 병이나 일이 다시 나타나는 것을 뜻해요.',
        example: '아주머니는 병이 재발해도 긍정적인 마음을 잃지 않으셨다.',
      },
      {
        word: '두 개의 수도꼭지 원리',
        type: '비유',
        meaning: '찬물 꼭지를 잠근다고 더운물이 나오지 않듯, 부정적 감정을 막는 것보다 긍정적 감정의 꼭지를 열어야 행복해진다는 비유예요.',
        example: '두 개의 수도꼭지 원리를 기억하며 오늘 있었던 좋았던 일을 떠올려 보았다.',
      },
    ],
    quizzes: [
      {
        id: 'bk-q-01-2-1',
        type: 'choice',
        question: '사물이나 현상을 관찰할 때 보고 생각하는 태도나 방향을 뜻하는 한자어는 무엇인가요?',
        options: ['관점', '지위', '구속', '멸종'],
        correctAnswer: '관점',
        explanation: '볼 관(觀), 점 점(點)을 쓰는 "관점"은 대상을 바라보는 방향과 태도를 뜻해요.',
      },
      {
        id: 'bk-q-01-2-2',
        type: 'ox',
        question: '"두 개의 수도꼭지 원리"에 따르면 차가운 물(부정적 감정) 꼭지만 꽉 잠그면 따뜻한 물(긍정적 감정)이 저절로 나온다.',
        correctAnswer: 'X',
        explanation: '찬물 꼭지를 잠근다고 따뜻한 물이 나오지는 않으며, 따뜻한 물(긍정과 장점) 꼭지를 직접 열어야 행복을 느낄 수 있어요.',
      },
    ],
  },
  'concept-01-stage-3': {
    vocabList: [
      {
        word: '감사',
        type: '한자어',
        hanja: '感謝',
        hanjaMeaning: '느낄 감(感) + 사례할 사(謝)',
        meaning: '이미 주어진 것들을 당연하게 여기지 않고 고맙게 여기는 마음과 태도예요.',
        example: '작은 일에도 감사를 표현하면 나뿐만 아니라 주변 사람도 행복해진다.',
      },
      {
        word: '대인관계',
        type: '한자어',
        hanja: '對人關係',
        hanjaMeaning: '대할 대(對) + 사람 인(人) + 관계할 관(關) + 매질 계(係)',
        meaning: '다른 사람들과 어울려 지내며 맺는 인간관계를 말해요.',
        example: '고마움을 자주 표현하는 습관은 긍정적인 대인관계에 큰 도움을 준다.',
      },
      {
        word: '순조롭게',
        type: '어휘',
        meaning: '아무런 방해나 탈 없이 예정대로 잘 진행되는 모양이에요.',
        example: '친구들과 힘을 합친 덕분에 모둠 발표 준비가 순조롭게 끝났다.',
      },
    ],
    quizzes: [
      {
        id: 'bk-q-01-3-1',
        type: 'choice',
        question: '연구에서 한 달 이상 꾸준히 실천했을 때 행복감이 커지고 우울감이 줄어든 활동은 무엇인가요?',
        options: ['세 가지 감사한 일 쓰기', '비싼 물건 세 개 사기', '불평 일기 쓰기', '밤늦게까지 게임하기'],
        correctAnswer: '세 가지 감사한 일 쓰기',
        explanation: '하루 동안 순조롭게 지나간 감사한 일 세 가지를 기록한 집단은 행복감이 꾸준히 높아졌어요.',
      },
      {
        id: 'bk-q-01-3-2',
        type: 'ox',
        question: '감사한 일 쓰기는 반드시 아주 특별하고 거창한 사건만 골라서 적어야 효과가 있다.',
        correctAnswer: 'X',
        explanation: '산책이나 맛있는 식사처럼 아주 작고 사소한 일이라도 고마움을 느낀 일이면 무엇이든 좋아요!',
      },
    ],
  },
  'concept-02-stage-1': {
    vocabList: [
      {
        word: '추구',
        type: '한자어',
        hanja: '追求',
        hanjaMeaning: '쫓을 추(追) + 구할 구(求)',
        meaning: '목적을 이룰 때까지 뒤쫓아 구한다는 뜻이에요.',
        example: '사람들은 자연과 예술 속에서 끊임없이 아름다움을 추구해 왔다.',
      },
      {
        word: '내적인 아름다움',
        type: '한자어',
        hanja: '內的',
        hanjaMeaning: '안 내(內) + 과녁 적(的)',
        meaning: '겉모습이 아니라 마음씨, 친절, 배려심, 용기 같은 내면과 행동에서 드러나는 아름다움이에요.',
        example: '내적인 아름다움은 시간이 지나도 쉽게 변하지 않고 더 단단해진다.',
      },
      {
        word: '견고해집니다',
        type: '한자어',
        hanja: '堅固',
        hanjaMeaning: '굳을 견(堅) + 굳을 고(固)',
        meaning: '무너지지 않고 아주 단단하고 굳세어진다는 뜻이에요.',
        example: '서로를 믿고 배려하면 친구 사이의 우정이 더욱 견고해진다.',
      },
      {
        word: '조화',
        type: '한자어',
        hanja: '調和',
        hanjaMeaning: '고를 조(調) + 화할 화(和)',
        meaning: '서로 다른 것들이 모순 없이 잘 어울리는 상태를 말해요.',
        example: '진정한 아름다움은 외적 아름다움과 내적 아름다움이 조화를 이룰 때 완성된다.',
      },
    ],
    quizzes: [
      {
        id: 'bk-q-02-1-1',
        type: 'choice',
        question: '글에서 설명한 "내적인 아름다움"의 특징으로 알맞은 것은 무엇인가요?',
        options: [
          '시간이 지나면 금방 사라진다.',
          '화장이나 옷차림으로만 만들 수 있다.',
          '친절·배려심·용기에서 드러나며 시간이 지날수록 더 견고해진다.',
          '첫눈에 1초 만에 모두 알아볼 수 있다.',
        ],
        correctAnswer: '친절·배려심·용기에서 드러나며 시간이 지날수록 더 견고해진다.',
        explanation: '내적인 아름다움은 마음에 뿌리를 두고 있어 시간이 지나도 변하지 않고 신뢰와 존경을 얻게 해 줍니다.',
      },
      {
        id: 'bk-q-02-1-2',
        type: 'ox',
        question: '진정한 아름다움은 외적인 아름다움과 내적인 아름다움이 조화를 이룰 때 완성된다.',
        correctAnswer: 'O',
        explanation: '본문 마지막 문단에서 외적 아름다움과 내적 아름다움을 함께 가꾸며 조화를 이루는 것이 중요하다고 강조했어요.',
      },
    ],
  },
  'concept-02-stage-2': {
    vocabList: [
      {
        word: '완공',
        type: '한자어',
        hanja: '完工',
        hanjaMeaning: '완전할 완(完) + 장인 공(工)',
        meaning: '건물이나 시설을 짓는 공사를 모두 끝마치는 것을 뜻해요.',
        example: '시드니 오페라 하우스는 1973년에 완공되어 세계적인 명소가 되었다.',
      },
      {
        word: '성실',
        type: '한자어',
        hanja: '誠實',
        hanjaMeaning: '정성 성(誠) + 열매 실(實)',
        meaning: '거짓이나 꾸밈이 없이 정성스럽고 참되게 일하는 태도예요.',
        example: '황제는 땀과 수고, 성실로 가득 찬 청소부 할머니의 손을 가장 아름다운 손으로 뽑았다.',
      },
    ],
    quizzes: [
      {
        id: 'bk-q-02-2-1',
        type: 'choice',
        question: '톨스토이 동화 <황제와 청소부>에서 황제가 청소부 할머니의 거친 손을 가장 아름다운 손으로 뽑은 까닭은 무엇인가요?',
        options: [
          '값비싼 향수와 보석으로 치장했기 때문에',
          '평생 흘린 땀과 수고, 성실함이 가득 담겨 있었기 때문에',
          '왕국에서 가장 손이 작고 하얗기 때문에',
          '아무 일도 하지 않고 손을 아꼈기 때문에',
        ],
        correctAnswer: '평생 흘린 땀과 수고, 성실함이 가득 담겨 있었기 때문에',
        explanation: '황제는 겉모습의 화려함이 아니라 성실함과 수고라는 내적 아름다움의 가치를 높이 평가했어요.',
      },
      {
        id: 'bk-q-02-2-2',
        type: 'ox',
        question: '호주 시드니 오페라 하우스는 조개 모양 지붕이 주변 바다·하늘 자연과 조화를 이루어 세계문화유산으로 지정되었다.',
        correctAnswer: 'O',
        explanation: '현대 건축 디자인과 주변 자연환경의 뛰어난 조화를 보여주는 대표적인 건축물입니다.',
      },
    ],
  },
  'concept-02-stage-3': {
    vocabList: [
      {
        word: '어원',
        type: '한자어',
        hanja: '語源',
        hanjaMeaning: '말씀 어(語) + 근원 원(源)',
        meaning: '어떤 단어가 처음 생겨난 근원이나 뿌리를 말해요.',
        example: '"아름답다"의 어원을 살펴보면 "나답다"라는 소중한 뜻이 담겨 있다.',
      },
      {
        word: '아(我)답다',
        type: '한자어',
        hanja: '我',
        hanjaMeaning: '나 아(我)',
        meaning: '15세기 문헌 『석보상절』에 나온 표현으로, "나답다", 곧 나 자신을 가장 잘 표현한다는 뜻이에요.',
        example: '남을 무조건 따라 하기보다 아(我)답게 살아가는 것이 진정한 아름다움이다.',
      },
      {
        word: '부합하는',
        type: '한자어',
        hanja: '符合',
        hanjaMeaning: '부호 부(符) + 합할 합(合)',
        meaning: '신표가 꼭 들어맞듯 서로 어긋남 없이 딱 들어맞는다는 뜻이에요.',
        example: '내 가치와 부합하는 일을 할 때 가장 나다운 빛이 난다.',
      },
    ],
    quizzes: [
      {
        id: 'bk-q-02-3-1',
        type: 'choice',
        question: '15세기 문헌 『석보상절』의 "아(我)답다"에서 비롯된 "아름답다"의 어원 풀이로 알맞은 뜻은 무엇인가요?',
        options: ['남보다 비싸다', '나답다(나 자신에게 어울리고 나를 잘 표현한다)', '유행을 무조건 따른다', '반짝거린다'],
        correctAnswer: '나답다(나 자신에게 어울리고 나를 잘 표현한다)',
        explanation: '한자 "아(我)"는 "나"를 뜻하므로 "아름답다"에는 "나답다"라는 깊은 뜻이 담겨 있어요.',
      },
      {
        id: 'bk-q-02-3-2',
        type: 'ox',
        question: '진정한 아름다움을 찾으려면 내 개성보다 다른 사람의 시선에 나를 무조건 맞추어야 한다.',
        correctAnswer: 'X',
        explanation: '나다움을 소중히 여기고 내 가치에 어울리게 나를 가꾸는 것이 진짜 아름다움이에요.',
      },
    ],
  },
  'concept-03-stage-1': {
    vocabList: [
      {
        word: '생태계',
        type: '한자어',
        hanja: '生態系',
        hanjaMeaning: '날 생(生) + 모양 태(態) + 이어맬 계(系)',
        meaning: '살아 있는 생물들과 그들이 살아가는 환경이 서로 연결되어 이루어진 큰 시스템이에요.',
        example: '숲, 강, 바다 등 생물과 환경이 어우러진 곳은 모두 생태계이다.',
      },
      {
        word: '생산자',
        type: '한자어',
        hanja: '生産者',
        hanjaMeaning: '날 생(生) + 낳을 산(産) + 놈 자(者)',
        meaning: '식물처럼 햇빛 등을 이용해 스스로 양분을 만드는 생물을 말해요.',
        example: '초록 식물은 생태계에서 양분을 만드는 생산자 역할을 맡는다.',
      },
      {
        word: '분해자',
        type: '한자어',
        hanja: '分解者',
        hanjaMeaning: '나눌 분(分) + 풀 해(解) + 놈 자(者)',
        meaning: '곰팡이·버섯·세균처럼 죽은 생물이나 배출물을 분해해 흙 속 양분으로 돌려보내는 생물이에요.',
        example: '분해자가 없다면 숲속은 죽은 나무와 낙엽으로 가득 쌓일 것이다.',
      },
      {
        word: '생물다양성',
        type: '한자어',
        hanja: '生物多樣性',
        hanjaMeaning: '생물(生物) + 많을 다(多) + 모양 양(樣) + 성품 성(性)',
        meaning: '여러 종류의 다양한 생물들이 서로 다른 역할을 맡으며 함께 공존하는 것을 뜻해요.',
        example: '생물다양성이 풍부할수록 생태계의 균형이 쉽게 무너지지 않는다.',
      },
    ],
    quizzes: [
      {
        id: 'bk-q-03-1-1',
        type: 'choice',
        question: '곰팡이, 버섯, 세균처럼 죽은 생물이나 배출물을 분해하여 흙 속 양분으로 돌려보내는 생물 요소는 무엇인가요?',
        options: ['생산자', '소비자', '분해자', '오염자'],
        correctAnswer: '분해자',
        explanation: '죽은 생물을 분해해 다시 식물이 쓸 수 있는 양분으로 돌려주는 생물은 "분해자"입니다.',
      },
      {
        id: 'bk-q-03-1-2',
        type: 'ox',
        question: '생물다양성이 줄어들더라도 생태계의 안정성과 균형에는 아무런 문제가 생기지 않는다.',
        correctAnswer: 'X',
        explanation: '생물다양성이 줄어들면 생태계의 균형과 안정성이 크게 위협받게 됩니다.',
      },
    ],
  },
  'concept-03-stage-2': {
    vocabList: [
      {
        word: '보이지 않는 고리',
        type: '비유',
        meaning: '먹이 사슬처럼 생물들이 서로 촘촘히 영향을 주고받으며 연결되어 있는 관계를 비유한 표현이에요.',
        example: '생태계의 모든 생물은 보이지 않는 고리로 이어져 있다.',
      },
      {
        word: '멸종',
        type: '한자어',
        hanja: '滅種',
        hanjaMeaning: '멸망할 멸(滅) + 씨 종(種)',
        meaning: '생물의 한 종류가 지구상에서 아주 사라져 없어지는 것을 뜻해요.',
        example: '서식지가 파괴되면서 많은 야생동물이 멸종 위기에 처했다.',
      },
      {
        word: '협약',
        type: '한자어',
        hanja: '協約',
        hanjaMeaning: '화합할 협(協) + 맺을 약(約)',
        meaning: '여러 나라나 단체가 힘을 합쳐 지키기로 맺은 공식적인 약속이에요.',
        example: '세계 여러 나라는 생태계 보존을 위해 생물종 다양성 협약을 맺었다.',
      },
    ],
    quizzes: [
      {
        id: 'bk-q-03-2-1',
        type: 'choice',
        question: '보르네오 섬 마을에서 모기를 잡으려고 디디티(살충제)를 마구 뿌린 뒤 일어난 일이 아닌 것은 무엇인가요?',
        options: [
          '살충제가 쌓인 바퀴벌레와 도마뱀을 먹은 고양이가 죽었다.',
          '고양이가 사라지자 들쥐가 늘어나 페스트가 퍼졌다.',
          '도마뱀이 사라지자 나방 애벌레가 나무 기둥을 갉아 먹어 지붕이 무너졌다.',
          '숲의 나무와 동물이 두 배로 건강해졌다.',
        ],
        correctAnswer: '숲의 나무와 동물이 두 배로 건강해졌다.',
        explanation: '디디티 살포로 먹이 사슬이 끊어지면서 고양이 죽음, 페스트 유행, 지붕 붕괴까지 연쇄 피해가 발생했어요.',
      },
      {
        id: 'bk-q-03-2-2',
        type: 'ox',
        question: '생태계는 보이지 않는 고리로 연결되어 있어 한 생물종에 이상이 생기면 결국 사람에게도 영향을 미친다.',
        correctAnswer: 'O',
        explanation: '모든 생물은 상호의존하고 있어 생태계 균형이 깨지면 인간도 안전할 수 없습니다.',
      },
    ],
  },
  'concept-03-stage-3': {
    vocabList: [
      {
        word: '우화',
        type: '한자어',
        hanja: '羽化',
        hanjaMeaning: '깃 우(羽) + 될 화(化)',
        meaning: '곤충이 번데기 허물을 벗고 날개 달린 어른벌레(성충)로 변신하는 과정을 말해요.',
        example: '러브버그는 짝짓기를 위해 한꺼번에 성충으로 우화하는 특징이 있다.',
      },
      {
        word: '복원',
        type: '한자어',
        hanja: '復元',
        hanjaMeaning: '회복할 복(復) + 으뜸 원(元)',
        meaning: '무너지거나 상한 것을 원래의 건강한 상태대로 되살려 놓는 것을 뜻해요.',
        example: '살충제를 함부로 뿌리면 생태계의 자연적인 복원 능력이 사라진다.',
      },
      {
        word: '천적',
        type: '한자어',
        hanja: '天敵',
        hanjaMeaning: '하늘 천(天) + 대적할 적(敵)',
        meaning: '자연계에서 어떤 생물을 잡아먹는 관계에 있는 생물을 말해요 (예: 모기와 잠자리).',
        example: '화학 살충제 대신 잠자리 같은 천적을 보호하면 도시 생태계를 건강하게 지킬 수 있다.',
      },
    ],
    quizzes: [
      {
        id: 'bk-q-03-3-1',
        type: 'choice',
        question: '글에 소개된 "러브버그"와 도시 생태계에 대한 설명으로 옳은 것은 무엇인가요?',
        options: [
          '러브버그 애벌레는 낙엽을 분해해 흙으로 돌려주어 생태계에 도움을 준다.',
          '러브버그는 사람을 물어 치명적인 독을 옮기는 해충이다.',
          '도시는 건물이 많아서 생태계라고 부를 수 없다.',
          '살충제를 많이 뿌릴수록 생태계의 자연 복원력이 강해진다.',
        ],
        correctAnswer: '러브버그 애벌레는 낙엽을 분해해 흙으로 돌려주어 생태계에 도움을 준다.',
        explanation: '러브버그는 해를 끼치지 않고 애벌레가 낙엽을 흙으로 되돌려 주며, 무분별한 살충제 살포가 오히려 생태계를 해칩니다.',
      },
      {
        id: 'bk-q-03-3-2',
        type: 'ox',
        question: '도시도 사람과 곤충, 식물이 함께 살아가는 하나의 생태계이므로 살충제 대신 천적 등을 활용해 생태적으로 관리해야 한다.',
        correctAnswer: 'O',
        explanation: '도시 역시 다양한 생물요소와 환경요소가 어우러진 도시생태계입니다.',
      },
    ],
  },
  'concept-04-stage-1': {
    vocabList: [
      {
        word: '상호작용',
        type: '한자어',
        hanja: '相互作用',
        hanjaMeaning: '서로 상(相) + 서로 호(互) + 지을 작(作) + 쓸 용(用)',
        meaning: '한쪽만 일방적으로 하는 것이 아니라 서로 영향을 주고받으며 어울리는 것을 뜻해요.',
        example: '건강한 관계는 배려와 공감을 바탕으로 서로 존중하며 상호작용하는 관계이다.',
      },
      {
        word: '갈등',
        type: '한자어',
        hanja: '葛藤',
        hanjaMeaning: '칡 갈(葛) + 등나무 등(藤)',
        meaning: '칡과 등나무가 서로 얽히듯, 사람 사이에 생각이나 입장이 달라 부딪히는 상태를 말해요.',
        example: '갈등이 생겼을 때 대화로 풀어가면 오히려 더 깊은 친구가 될 수 있다.',
      },
      {
        word: '비 온 뒤에 땅이 굳어진다',
        type: '비유',
        meaning: '어려운 일이나 다툼을 겪고 잘 해결한 뒤에 관계가 이전보다 훨씬 더 단단해짐을 뜻하는 속담이에요.',
        example: '친구와 오해를 풀고 사과했더니 비 온 뒤에 땅이 굳어진다더니 더 친해졌다.',
      },
    ],
    quizzes: [
      {
        id: 'bk-q-04-1-1',
        type: 'choice',
        question: '(가) 글에서 설명한 "건강한 관계"의 모습으로 가장 알맞은 것은 무엇인가요?',
        options: [
          '한 사람이 무조건 참으며 일방적으로 희생하는 관계',
          '힘센 친구 한 명이 모든 것을 마음대로 결정하는 관계',
          '배려와 공감을 바탕으로 서로 이해하고 존중하며 함께 성장하는 관계',
          '의견이 다르면 다시는 대화하지 않는 관계',
        ],
        correctAnswer: '배려와 공감을 바탕으로 서로 이해하고 존중하며 함께 성장하는 관계',
        explanation: '건강한 관계는 일방적 희생이나 주도가 아니라 서로 이해하고 상호작용하는 관계입니다.',
      },
      {
        id: 'bk-q-04-1-2',
        type: 'ox',
        question: '(나) <콩닥콩닥 짝 바꾸는 날>에서 승연이는 창훈이를 일주일 동안 도와주고 함께 놀면서 창훈이의 따뜻한 진심을 이해하게 되었다.',
        correctAnswer: 'O',
        explanation: '함께 시간을 보내고 배려를 나누면서 미움이 이해와 우정으로 바뀌었어요.',
      },
    ],
  },
  'concept-04-stage-2': {
    vocabList: [
      {
        word: '공감',
        type: '한자어',
        hanja: '共感',
        hanjaMeaning: '한가지 공(共) + 느낄 감(感)',
        meaning: '다른 사람의 입장이 되어 그 사람의 생각과 감정을 이해하고 함께 느끼는 마음이에요.',
        example: '친구의 고민을 진심으로 공감해 주는 것만으로도 큰 위로가 된다.',
      },
      {
        word: '생각 공감',
        type: '어휘',
        meaning: '상대방의 입장에서 생각해 보고 "왜 저런 감정을 느낄까?" 이해하려는 능력이에요.',
        example: '달리기하다 넘어진 친구가 얼마나 창피할까 헤아려 보는 것은 생각 공감이다.',
      },
      {
        word: '행동 공감',
        type: '어휘',
        meaning: '상대방의 아픔이나 어려움을 덜어 주기 위해 직접 돕고 실천하려는 마음이에요.',
        example: '넘어진 친구에게 손을 내밀어 함께 일으켜 세워 주는 것은 행동 공감이다.',
      },
    ],
    quizzes: [
      {
        id: 'bk-q-04-2-1',
        type: 'choice',
        question: '세 가지 공감 유형 가운데 "상대방의 고통을 덜어주기 위해 직접 돕고 싶어 하는 마음과 실천"을 무엇이라고 하나요?',
        options: ['생각 공감', '마음 공감', '행동 공감', '기억 공감'],
        correctAnswer: '행동 공감',
        explanation: '생각으로 이해하고(생각 공감), 함께 느낀 뒤(마음 공감), 실제로 돕는 것을 "행동 공감"이라고 해요.',
      },
      {
        id: 'bk-q-04-2-2',
        type: 'ox',
        question: '생각 공감, 마음 공감, 행동 공감이 함께 작용할 때 상대방을 더 깊이 이해하고 진심으로 도울 수 있다.',
        correctAnswer: 'O',
        explanation: '세 가지 공감이 어우러질 때 건강한 관계가 더욱 깊어집니다.',
      },
    ],
  },
  'concept-05-stage-1': {
    vocabList: [
      {
        word: '구속',
        type: '한자어',
        hanja: '拘束',
        hanjaMeaning: '잡을 구(拘) + 묶을 속(束)',
        meaning: '행동이나 생각의 자유를 억지로 제한하거나 묶어 두는 것을 뜻해요.',
        example: '자유란 남에게 구속받지 않고 자기 의사대로 행동하며 책임지는 것이다.',
      },
      {
        word: '소극적 자유',
        type: '한자어',
        hanja: '消極的自由',
        hanjaMeaning: '사라질 소(消) + 다할 극(極)',
        meaning: '다른 사람이나 사회로부터 부당한 간섭이나 방해를 받지 않을 자유를 뜻해요.',
        example: '내 일기장을 허락 없이 남이 보지 못하게 하는 것은 소극적 자유에 해당한다.',
      },
      {
        word: '적극적 자유',
        type: '한자어',
        hanja: '積極的自由',
        hanjaMeaning: '쌓을 적(積) + 다할 극(極)',
        meaning: '내가 내 삶의 주인이 되어 스스로 목표를 정하고 나를 통제·실현할 수 있는 자유예요.',
        example: '스스로 아침 독서 계획을 세워 실천하는 것은 적극적 자유의 모습이다.',
      },
    ],
    quizzes: [
      {
        id: 'bk-q-05-1-1',
        type: 'choice',
        question: '철학자 벌린이 구분한 두 가지 자유 중 "다른 사람이나 사회로부터 간섭받지 않을 자유"를 무엇이라고 하나요?',
        options: ['소극적 자유', '적극적 자유', '무한한 방종', '강제적 의무'],
        correctAnswer: '소극적 자유',
        explanation: '간섭받지 않을 자유는 "소극적 자유", 스스로 주인이 되어 통제하는 자유는 "적극적 자유"입니다.',
      },
      {
        id: 'bk-q-05-1-2',
        type: 'ox',
        question: '나의 적극적 자유를 누리기 위해서라면 다른 사람의 자유를 침해해도 괜찮다.',
        correctAnswer: 'X',
        explanation: '벌린은 내 자유만큼 다른 사람이 간섭받지 않을 소극적 자유도 함께 존중해야 한다고 강조했어요.',
      },
    ],
  },
  'concept-05-stage-2': {
    vocabList: [
      {
        word: '방종',
        type: '한자어',
        hanja: '放縱',
        hanjaMeaning: '놓을 방(放) + 놓아줄 종(縱)',
        meaning: '책임이나 규칙, 타인에 대한 존중 없이 제멋대로 행동하는 것을 말해요.',
        example: '다른 사람에게 피해를 주면서 내 마음대로 하는 것은 자유가 아니라 방종이다.',
      },
      {
        word: '자기 안의 감시 카메라',
        type: '비유',
        meaning: '아무도 보지 않을 때도 옳고 그름을 스스로 판단하게 해 주는 마음속 "양심"을 비유한 표현이에요.',
        example: '투명 반지를 끼더라도 우리에게는 자기 안의 감시 카메라인 양심이 있다.',
      },
      {
        word: '양심',
        type: '한자어',
        hanja: '良心',
        hanjaMeaning: '어질 량(良) + 마음 심(心)',
        meaning: '사물의 옳고 그름을 스스로 깨닫고 바르게 행동하려는 착한 마음이에요.',
        example: '양심에 부끄럽지 않도록 정직하게 행동하고 책임을 진다.',
      },
    ],
    quizzes: [
      {
        id: 'bk-q-05-2-1',
        type: 'choice',
        question: '철학자 존 스튜어트 밀이 『자유론』에서 말한 참된 자유의 한계 조건은 무엇인가요?',
        options: [
          '힘이 센 사람만 자유를 누릴 수 있다.',
          '다른 사람에게 부당한 피해를 주지 않는 한에서 자유가 보장된다.',
          '투명 인간이 되면 어떤 나쁜 일을 해도 자유이다.',
          '아무도 안 볼 때는 책임을 지지 않아도 된다.',
        ],
        correctAnswer: '다른 사람에게 부당한 피해를 주지 않는 한에서 자유가 보장된다.',
        explanation: '타인에게 해를 끼치는 행동은 참된 자유가 아니라 방종입니다.',
      },
      {
        id: 'bk-q-05-2-2',
        type: 'ox',
        question: '참된 자유에는 자신의 선택이 가져올 결과를 알고 스스로 책임을 지는 태도가 반드시 따른다.',
        correctAnswer: 'O',
        explanation: '자유와 책임은 바늘과 실처럼 항상 함께 다닙니다.',
      },
    ],
  },
  'concept-05-stage-3': {
    vocabList: [
      {
        word: '헌법',
        type: '한자어',
        hanja: '憲法',
        hanjaMeaning: '법 헌(憲) + 법 법(法)',
        meaning: '국민의 기본적인 권리와 의무를 정한 우리나라의 가장 으뜸이 되는 최고 법이에요.',
        example: '대한민국 헌법은 모든 국민의 인간다운 존엄과 자유권을 보장한다.',
      },
      {
        word: '존엄',
        type: '한자어',
        hanja: '尊嚴',
        hanjaMeaning: '높을 존(尊) + 엄할 엄(嚴)',
        meaning: '함부로 침해할 수 없을 만큼 소중하고 귀하여 우러러볼 만한 가치를 뜻해요.',
        example: '모든 사람은 태어날 때부터 인간으로서의 존엄과 가치를 지닌다.',
      },
      {
        word: '의무',
        type: '한자어',
        hanja: '義務',
        hanjaMeaning: '옳을 의(義) + 힘쓸 무(務)',
        meaning: '공동체 구성원으로서 마땅히 지켜야 하고 맡아서 해야 할 책임이에요.',
        example: '헌법에는 권리뿐만 아니라 교육·환경보전·납세 등의 의무도 함께 적혀 있다.',
      },
    ],
    quizzes: [
      {
        id: 'bk-q-05-3-1',
        type: 'choice',
        question: '대한민국 헌법 제2장에 나타난 내용 중 성격이 다른 하나("국민의 의무")는 무엇인가요?',
        options: ['거주·이전의 자유', '직업선택의 자유', '학문과 예술의 자유', '환경보전 노력의 의무'],
        correctAnswer: '환경보전 노력의 의무',
        explanation: '신체·거주이전·직업선택·학문예술은 국민의 자유(권리)이고, 교육·근로·환경보전·납세·국방은 국민의 의무입니다.',
      },
      {
        id: 'bk-q-05-3-2',
        type: 'ox',
        question: '헌법 제10조는 모든 국민이 인간으로서의 존엄과 가치를 가지며 행복을 추구할 권리가 있음을 밝히고 있다.',
        correctAnswer: 'O',
        explanation: '헌법 제10조는 모든 기본권의 바탕이 되는 인간의 존엄성과 행복추구권 조항입니다.',
      },
    ],
  },
  'concept-06-stage-1': {
    vocabList: [
      {
        word: '주체성',
        type: '한자어',
        hanja: '主體性',
        hanjaMeaning: '주인 주(主) + 몸 체(體) + 성품 성(性)',
        meaning: '남에게 휩쓸리는 자동인형이 아니라 내가 주인이 되어 자유롭고 자주적으로 판단·실천하는 성질이에요.',
        example: '내가 진짜 원하는 것이 무엇인지 고민할 때 주체성이 자라난다.',
      },
      {
        word: '스스로 성장하고 발전해나가는 나무',
        type: '비유',
        meaning: '사람은 공장에서 찍어내는 기계가 아니라 내면의 힘으로 각자의 방향으로 자라나는 소중한 존재임을 비유한 표현이에요.',
        example: '우리는 모두 고유한 빛깔을 지닌 스스로 성장하고 발전해나가는 나무이다.',
      },
    ],
    quizzes: [
      {
        id: 'bk-q-06-1-1',
        type: 'choice',
        question: '(가) <꽃들에게 희망을>에서 노랑애벌레의 모습을 통해 깨달을 수 있는 점은 무엇인가요?',
        options: [
          '남을 밟고 기둥 꼭대기로 올라가야만 성공한다.',
          '남들이 가는 길을 아무 생각 없이 똑같이 따라가야 안전하다.',
          '맹목적인 경쟁 대신 내 안의 가능성을 찾아 스스로 나비가 되어 날아올라야 한다.',
          '혼자 동굴 속에 숨어서 아무것도 하지 말아야 한다.',
        ],
        correctAnswer: '맹목적인 경쟁 대신 내 안의 가능성을 찾아 스스로 나비가 되어 날아올라야 한다.',
        explanation: '남을 밟고 오르는 애벌레 기둥에서 벗어나 주체적으로 자신의 길을 찾는 중요성을 보여 줍니다.',
      },
      {
        id: 'bk-q-06-1-2',
        type: 'ox',
        question: '주체성이란 외부의 시선에만 맞추지 않고 "진짜 내가 하고 싶은 것"을 스스로 생각하고 선택하는 힘이다.',
        correctAnswer: 'O',
        explanation: '인간은 자동인형이 아니라 내적인 힘으로 성장하는 주체적 존재입니다.',
      },
    ],
  },
  'concept-06-stage-2': {
    vocabList: [
      {
        word: '사회 참여',
        type: '한자어',
        hanja: '社會參與',
        hanjaMeaning: '모일 사(社) + 모일 회(會) + 참여할 참(參) + 더불 여(與)',
        meaning: '개인이 우리 주변과 사회의 문제에 관심을 가지고 더 나은 공동체를 만들기 위해 직접 행동하는 것이에요.',
        example: '화살표 청년과 아이스 버킷 챌린지는 모두 따뜻한 사회 참여 사례이다.',
      },
      {
        word: '자발적',
        type: '한자어',
        hanja: '自發的',
        hanjaMeaning: '스스로 자(自) + 일으킬 발(發)',
        meaning: '누가 시켜서 억지로 하는 것이 아니라 스스로 우러나와 행동하는 것을 뜻해요.',
        example: '시민들의 자발적 참여가 모여 큰 사회적 변화를 만들어 냈다.',
      },
    ],
    quizzes: [
      {
        id: 'bk-q-06-2-1',
        type: 'choice',
        question: '(가) "화살표 청년"과 (나) "아이스 버킷 챌린지"의 공통점으로 가장 알맞은 것은 무엇인가요?',
        options: [
          '정부가 벌금을 매겨 강제로 시킨 일이다.',
          '개인의 작은 관심과 자발적인 사회 참여가 사회를 긍정적으로 변화시켰다.',
          '오직 유명한 어른들만 참여할 수 있는 활동이었다.',
          '다른 사람에게 불편을 주기 위해 시작한 장난이었다.',
        ],
        correctAnswer: '개인의 작은 관심과 자발적인 사회 참여가 사회를 긍정적으로 변화시켰다.',
        explanation: '두 사례 모두 개인의 공감과 자발적 실천이 제도 개선과 환자 지원이라는 큰 사회 변화를 이끌어냈어요.',
      },
      {
        id: 'bk-q-06-2-2',
        type: 'ox',
        question: '초등학생 같은 개인 한 사람의 작은 행동은 사회에 아무런 영향을 줄 수 없다.',
        correctAnswer: 'X',
        explanation: '화살표 청년의 작은 스티커 하나가 도시 전체 정류장 제도를 바꾼 것처럼 개인과 사회는 서로 큰 영향을 주고받습니다.',
      },
    ],
  },
  'concept-06-stage-3': {
    vocabList: [
      {
        word: '다수결',
        type: '한자어',
        hanja: '多數決',
        hanjaMeaning: '많을 다(多) + 셈 수(數) + 결정할 결(決)',
        meaning: '의견이 나뉠 때 더 많은 사람이 찬성하는 쪽의 의견으로 결정하는 방법이에요.',
        example: '다수결로 결정하기 전에는 반드시 충분한 대화와 토론이 먼저 이루어져야 한다.',
      },
      {
        word: '소수의 의견',
        type: '한자어',
        hanja: '少數意見',
        hanjaMeaning: '적을 소(少) + 셈 수(數)',
        meaning: '찬성한 사람 수는 적지만 함께 고려하고 존중해야 할 다른 입장의 의견이에요.',
        example: '민주주의에서는 다수결로 결정한 뒤에도 소수의 의견을 존중하고 배려한다.',
      },
    ],
    quizzes: [
      {
        id: 'bk-q-06-3-1',
        type: 'choice',
        question: '다수결의 원칙을 올바르게 활용하는 민주적 의사결정 태도로 알맞은 것은 무엇인가요?',
        options: [
          '토론 없이 무조건 10초 만에 손들어 결정하고 끝낸다.',
          '수가 적은 소수의 의견은 틀린 것이므로 아예 듣지 않는다.',
          '충분한 대화와 토론을 거치고, 결정 후에도 소수 의견을 존중한다.',
          '목소리가 가장 큰 사람의 의견만 따른다.',
        ],
        correctAnswer: '충분한 대화와 토론을 거치고, 결정 후에도 소수 의견을 존중한다.',
        explanation: '다수결이 항상 완벽한 정답을 보장하지는 않으므로 충분한 토의와 소수 의견 존중이 꼭 필요합니다.',
      },
      {
        id: 'bk-q-06-3-2',
        type: 'ox',
        question: '다수결은 빠르고 평등하게 결정할 수 있는 장점이 있지만, 소수의 의견을 놓칠 수 있다는 한계도 있다.',
        correctAnswer: 'O',
        explanation: '본문에서 설명한 다수결의 장점과 한계를 정확히 이해했어요!',
      },
    ],
  },
};

// 북돋움 JSON의 모든 단원·단계를 ReadingPassage 배열로 변환
export const BUKDODUM_PASSAGES: ReadingPassage[] = rawBukdodum.units.flatMap(
  (unit, unitIdx) => {
    const unitMeta = UNIT_CATEGORY_MAP[unit.unitId] || {
      category: '문학·인문' as TopicCategory,
      genre: '교과 융합' as const,
      difficulty: '5학년(표준)' as DifficultyLevel,
    };
    const resolvedStandards = getStandardsByCodes(unit.standards);

    return unit.stages
      .filter((st) => st.passages && st.passages.length > 0)
      .map((st) => {
        const key = `${unit.unitId}-stage-${st.stage}`;
        const supplement = STAGE_SUPPLEMENTS[key] || {
          vocabList: [],
          quizzes: [],
        };

        const paragraphs = st.passages.flatMap((p) => {
          const lines = p.text
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean);
          if (st.passages.length > 1) {
            return [`${p.label} [${p.title}]`, ...lines];
          }
          return lines;
        });

        const uniqueSources = Array.from(
          new Set(st.passages.map((p) => p.source).filter(Boolean))
        );

        const stageDifficulty: DifficultyLevel =
          st.stage === 1
            ? '4학년(기초)'
            : st.stage === 2
            ? unitMeta.difficulty
            : '6학년(심화)';

        return {
          id: `bukdodum-${unit.unitId}-s${st.stage}`,
          unitId: unit.unitId,
          unitNumber: unitIdx + 1,
          unitConcept: unit.concept,
          stageNumber: st.stage,
          stageName: st.stageName,
          sessions: unit.sessions,
          keywords: unit.keywords,
          learningObjectives: unit.learningObjectives,
          standards: resolvedStandards,
          title: `[${unitIdx + 1}단원 · ${unit.concept}] ${st.subTopic}`,
          subtitle: `${st.stage}단계(${st.stageName}) · 핵심어: ${unit.keywords.join(', ')}`,
          genre: unitMeta.genre,
          category: unitMeta.category,
          difficulty: stageDifficulty,
          estimatedMinutes: 5,
          xpReward: 30,
          paragraphs,
          subPassages: st.passages,
          bukdodumActivities: st.activities || [],
          sourceOrgTitle: BUKDODUM_CITATION_TEXT,
          primarySource: uniqueSources.join(' / '),
          vocabList: supplement.vocabList,
          quizzes: supplement.quizzes,
        };
      });
  }
);

// 북돋움 단원 연계 교과 상식 카드
export const BUKDODUM_TRIVIA: TriviaCard[] = [
  {
    id: 'bk-trivia-1',
    unitConcept: '2단원 아름다움',
    subject: '예술',
    emoji: '🏛️',
    title: '귤 조각에서 탄생한 시드니 오페라 하우스의 비밀!',
    summary: '건축가 욘 우존이 조개 모양 지붕을 설계할 때 쓴 수학·자연의 원리',
    detail:
      '북돋움 2단원에 등장한 호주 시드니 오페라 하우스의 볼록한 지붕들은 사실 하나의 커다란 구(공 모양)에서 잘라 낸 조각들이에요! 건축가 욘 우존이 귤껍질을 벗기다가 "하나의 공 모양에서 조각을 떼어내면 휘어진 지붕을 조립식으로 지을 수 있겠다!"라는 아이디어를 얻었답니다.',
    funFact: '지붕 위에는 스웨덴에서 만든 백만 개가 넘는 하얀 타일이 덮여 있어 햇빛을 받으면 보석처럼 빛나요!',
    sourceNote: `${BUKDODUM_CITATION_TEXT} 2단원 '아름다움' 연계`,
    checkQuestion: '욘 우존이 시드니 오페라 하우스 지붕 구조를 해결할 때 힌트를 얻은 과일은 무엇일까요?',
    checkOptions: ['귤(오렌지) 껍질', '수박 씨앗', '바나나 줄기'],
    checkAnswer: '귤(오렌지) 껍질',
    checkExplanation: '하나의 구(공 모양) 표면에서 조각을 잘라내는 아이디어를 귤껍질에서 얻었어요!',
    xpReward: 15,
  },
  {
    id: 'bk-trivia-2',
    unitConcept: '3단원 생태',
    subject: '과학',
    emoji: '🦋',
    title: '1992년 리우 회의와 "생물종 다양성 협약"',
    summary: '지구촌 3,000만 종의 생물 고리를 지키기 위한 세계의 약속',
    detail:
      '북돋움 3단원 보르네오 섬 이야기에서 보았듯, 한 생물이 사라지면 먹이 그물 전체가 흔들려요. 그래서 1992년 브라질 리우데자네이루에 세계 각국 대표들이 모여 지구의 다양한 생물과 서식지를 함께 보전하자는 "생물종 다양성 협약"을 맺었답니다.',
    funFact: '매년 5월 22일은 유엔(UN)이 정한 "세계 생물다양성의 날"이에요!',
    sourceNote: `${BUKDODUM_CITATION_TEXT} 3단원 '생태' 연계`,
    checkQuestion: '다양한 생물들이 서로 다른 역할을 하며 함께 살아가는 것을 무엇이라고 하나요?',
    checkOptions: ['생물다양성', '단일경작', '열섬현상'],
    checkAnswer: '생물다양성',
    checkExplanation: '생물다양성이 잘 보존될 때 생태계의 균형과 복원력이 건강하게 유지됩니다.',
    xpReward: 15,
  },
  {
    id: 'bk-trivia-3',
    unitConcept: '5단원 자유와 책임',
    subject: '사회',
    emoji: '⚖️',
    title: '플라톤의 투명 반지, "기게스의 반지"란 무엇일까?',
    summary: '아무도 보지 않을 때도 우리는 왜 바르게 행동해야 할까?',
    detail:
      '고대 그리스 철학자 플라톤의 책 『국가론』에는 반지 보석을 손바닥 안쪽으로 돌리면 투명 인간이 되는 "기게스의 반지" 이야기가 나와요. 누가 보지 않더라도 내 안의 양심에 따라 스스로를 통제하고 남에게 피해를 주지 않는 것이 진짜 자유인의 모습이라는 깊은 질문을 던져 준답니다.',
    funFact: '영화 <반지의 제왕>에 나오는 절대반지도 바로 이 기게스의 반지 이야기에서 영감을 받았어요!',
    sourceNote: `${BUKDODUM_CITATION_TEXT} 5단원 '자유와 책임' 연계`,
    checkQuestion: '아무도 보지 않을 때도 스스로 옳고 그름을 판단하게 하는 마음속 감시 카메라는 무엇일까요?',
    checkOptions: ['양심', '방종', '욕심'],
    checkAnswer: '양심',
    checkExplanation: '양심(良心)은 타인에게 해가 되는지 스스로 살피고 책임지게 하는 마음의 나침반이에요.',
    xpReward: 15,
  },
  {
    id: 'bk-trivia-4',
    unitConcept: '6단원 개인과 사회',
    subject: '융합',
    emoji: '🗳️',
    title: '다수결만 하면 무조건 민주주의일까?',
    summary: '토론 없는 다수결의 함정과 소수 의견 존중의 지혜',
    detail:
      '북돋움 6단원에서 배운 것처럼 다수결은 빠르고 편리하지만, 만약 충분한 대화 없이 표결만 하면 소수 친구들의 소중한 권리나 더 좋은 아이디어를 놓칠 수 있어요. 그래서 민주적 의사결정에서는 표결 전 "충분한 토의"와 결정 후 "소수 의견 배려"가 꼭 함께 가야 해요!',
    funFact: '학급 회의에서 소수 의견을 낸 친구의 아이디어를 다음 달 계획에 반영하는 것도 멋진 민주주의 실천이에요!',
    sourceNote: `${BUKDODUM_CITATION_TEXT} 6단원 '개인과 사회' 연계`,
    checkQuestion: '민주적인 다수결을 위해 표결하기 전에 반드시 거쳐야 하는 과정은 무엇일까요?',
    checkOptions: ['충분한 대화와 토론', '가위바위보', '제비뽑기'],
    checkAnswer: '충분한 대화와 토론',
    checkExplanation: '서로의 근거를 충분히 듣고 대화한 뒤에 결정해야 소수 의견도 존중할 수 있어요.',
    xpReward: 15,
  },
];

// 북돋움 활동 논제 기반 토론 거리
export const BUKDODUM_DEBATES: DebateTopic[] = [
  {
    id: 'bk-debate-happy',
    unitConcept: '1단원 행복',
    emoji: '🌈',
    title: '관점을 바꾸면 어떤 불만이나 힘든 일도 행복으로 바꿀 수 있을까?',
    category: '1단원 · 행복과 관점',
    background:
      '북돋움 1단원에서는 같은 상황도 관점을 바꾸면 긍정적인 면을 찾아 행복해질 수 있다고 배웠어요. 과연 마음먹기(관점 바꾸기)만으로 세상의 모든 불만을 행복으로 바꿀 수 있을까요?',
    proPoints: [
      '"두 개의 수도꼭지 원리"처럼 힘든 일 속에서도 감사할 점을 찾으면 마음이 훨씬 즐거워져요.',
      '이미 일어난 일에 불평만 하기보다 좋은 면을 바라볼 때 문제를 이겨낼 힘이 생겨요.',
    ],
    conPoints: [
      '사고나 부당한 피해처럼 누가 보아도 아픈 일은 관점만 바꾼다고 행복해지기 어려워요.',
      '불만을 무조건 참기보다 잘못된 환경이나 규칙을 직접 고치려는 노력도 필요해요.',
    ],
    initialProCount: 19,
    initialConCount: 14,
    sourceNote: `${BUKDODUM_CITATION_TEXT} 1단원 2단계 활동 논제 기반`,
  },
  {
    id: 'bk-debate-eco',
    unitConcept: '3단원 생태',
    emoji: '🪲',
    title: '도심에 떼 지어 나타나는 러브버그, 살충제로 방제해야 할까?',
    category: '3단원 · 도시생태계',
    background:
      '러브버그는 독이 없고 애벌레가 낙엽을 분해해 생태계에 도움을 주는 익충이지만, 한꺼번에 수백 마리가 몰려다녀 시민들이 큰 불편을 겪기도 해요. 살충제를 뿌려 없애야 할까요, 참고 공존해야 할까요?',
    proPoints: [
      '집과 상점 안까지 벌레 떼가 들어오면 시민들의 일상생활과 위생 불편이 너무 커요.',
      '사람이 많이 모이는 구역만이라도 제한적인 방제를 해서 불편을 줄여야 해요.',
    ],
    conPoints: [
      '살충제를 마구 뿌리면 잠자리 같은 천적까지 죽고 도시 생태계의 복원 능력이 무너져요.',
      '러브버그는 1~2주면 자연히 사라지므로 물 뿌리기나 방충망 점검처럼 친환경 대처가 좋아요.',
    ],
    initialProCount: 13,
    initialConCount: 21,
    sourceNote: `${BUKDODUM_CITATION_TEXT} 3단원 3단계 '도시가 생태계라고요?' 기반`,
  },
  {
    id: 'bk-debate-free',
    unitConcept: '5·6단원 자유와 사회',
    emoji: '🥛',
    title: '학급 다수결로 정한 "우유 당번 1인 1역", 우유를 안 마시는 친구도 꼭 해야 할까?',
    category: '5·6단원 · 자유와 책임',
    background:
      '북돋움 5단원 사례처럼 학급 회의에서 다수결로 우유 급식 당번을 정했어요. 우유를 신청하지 않은 친구는 "내 자유 침해"라며 거부하고, 다른 친구들은 "학급 공동체의 약속"이라고 말합니다.',
    proPoints: [
      '민주적인 학급 회의로 정한 공동체 규칙이므로 구성원 모두가 책임을 나누어 맡아야 해요.',
      '내가 직접 쓰지 않는 공간이나 일이라도 우리 반 전체를 위해 돕는 배려가 필요해요.',
    ],
    conPoints: [
      '우유를 마시지도 않는 친구에게 우유 상자 운반을 강요하는 것은 소수 의견과 개인 자유 침해예요.',
      '우유를 마시는 친구들끼리 당번을 맡고, 안 마시는 친구는 다른 1인 1역을 맡는 것이 공정해요.',
    ],
    initialProCount: 16,
    initialConCount: 18,
    sourceNote: `${BUKDODUM_CITATION_TEXT} 5단원 2단계 & 6단원 3단계 연계 논제`,
  },
];

// 북돋움 단원 연계 진로 및 직업 인터뷰 카드
export const BUKDODUM_CAREERS: CareerProfile[] = [
  {
    id: 'bk-career-psychologist',
    unitConcept: '1·4단원 행복·관계',
    emoji: '💛',
    mentorName: '마음봄 심리학 연구원 멘토',
    title: '긍정심리학자 · 상담전문가',
    field: '심리 · 인문 상담',
    tagline: '사람들의 마음 수도꼭지를 따뜻하게 열어 행복과 공감을 돕는 전문가',
    description:
      '북돋움 1단원 <초등 행복 교과서>를 만든 행복연구센터 연구원들처럼, 사람이 언제 행복을 느끼는지 과학적으로 연구하고 갈등을 겪는 친구들의 마음을 상담해 주는 직업이에요.',
    dailyTasks: [
      '감사 일기·공감 훈련처럼 행복감을 높이는 프로그램 연구하기',
      '친구 관계나 마음 고민이 있는 어린이·청소년 상담하기',
      '학교와 사회에 건강한 관계 맺기 방법 알리기',
    ],
    keySkills: ['깊은 공감 능력', '따뜻한 경청 태도', '마음 관찰력'],
    relatedSubjects: ['국어', '도덕', '사회'],
    interview: [
      {
        question: '심리학자는 다른 사람의 마음을 마법처럼 다 읽나요?',
        answer:
          '마법이 아니라 상대방의 말과 표정을 끝까지 귀 기울여 듣는 "생각 공감"과 "마음 공감" 덕분이에요! 글을 읽으며 등장인물의 마음을 추론해 보는 연습이 큰 도움이 된답니다.',
      },
      {
        question: '오늘 바로 실천할 수 있는 행복 습관을 추천해 주세요!',
        answer:
          '자기 전에 오늘 고마웠던 작은 일 세 가지를 공책에 적어 보세요. 마음속 따뜻한 물 수도꼭지가 활짝 열릴 거예요!',
      },
    ],
    recommendedTopic: '문학·인문',
    xpReward: 20,
  },
  {
    id: 'bk-career-ecologist',
    unitConcept: '3단원 생태',
    emoji: '🌿',
    mentorName: '초록고리 생태 연구원 멘토',
    title: '도시생태학자 · 생물다양성 연구원',
    field: '생태 · 환경과학',
    tagline: '도시 속 곤충·식물·사람이 조화롭게 공존하는 방법을 찾는 자연 탐정',
    description:
      '북돋움 3단원의 보르네오 섬 사례나 러브버그 연구처럼, 자연과 도시 생태계의 보이지 않는 연결 고리를 조사하고 살충제 없이도 건강한 환경을 지키는 방법을 연구해요.',
    dailyTasks: [
      '도시 공원과 하천에 사는 동식물 생물다양성 조사하기',
      '살충제 대신 천적을 활용한 친환경 생태 관리법 제안하기',
      '멸종 위기 생물 서식지 복원 프로젝트 진행하기',
    ],
    keySkills: ['생명 존중 태도', '끈기 있는 관찰력', '원인·결과 추론력'],
    relatedSubjects: ['과학', '실과', '사회'],
    interview: [
      {
        question: '벌레가 무서워도 생태 연구원이 될 수 있을까요?',
        answer:
          '처음엔 낯설어도 그 작은 곤충이 낙엽을 흙으로 돌려주는 고마운 "분해자"라는 사실을 알게 되면 무서움 대신 신기함과 고마움이 생긴답니다!',
      },
      {
        question: '초등학생이 생태계를 지키는 가장 쉬운 방법은 무엇인가요?',
        answer:
          '학교 화단이나 공원에서 만나는 작은 풀과 곤충의 이름을 하나씩 불러 주고 함부로 해치지 않는 것부터 시작해 보세요!',
      },
    ],
    recommendedTopic: '환경·경제',
    xpReward: 20,
  },
  {
    id: 'bk-career-architect',
    unitConcept: '2단원 아름다움',
    emoji: '🏛️',
    mentorName: '하늘빛 공공건축가 멘토',
    title: '친환경 공공건축가',
    field: '건축 · 예술 디자인',
    tagline: '시드니 오페라 하우스처럼 자연과 조화를 이루는 아름다운 공간을 짓는 예술가',
    description:
      '북돋움 2단원에 소개된 건축가 욘 우존처럼, 주변 자연 풍경과 어우러지면서도 그 안을 이용하는 모든 사람을 따뜻하게 배려하는 도서관·학교·공연장을 설계해요.',
    dailyTasks: [
      '주변 바다·숲·하늘과 조화를 이루는 건물 모양 스케치하기',
      '어린이·노인·장애인 모두가 편하게 이동하는 공간 설계하기',
      '안전하고 튼튼하게 완공되도록 현장 살피기',
    ],
    keySkills: ['미적 감수성', '공간 상상력', '사용자를 향한 배려심'],
    relatedSubjects: ['미술', '수학', '과학'],
    interview: [
      {
        question: '정말 아름다운 건축물은 어떤 건물인가요?',
        answer:
          '겉모습(외적 아름다움)만 화려한 건물이 아니라, 그 안에서 지내는 사람들을 편안하게 감싸 주는 배려(내적 아름다움)가 조화를 이룬 건물이 진짜 명작이에요!',
      },
      {
        question: '건축가를 꿈꾸는 친구들에게 해주고 싶은 말은요?',
        answer:
          '매일 다니는 학교 교실이나 도서관을 보며 "여기를 어떻게 바꾸면 친구들이 더 행복할까?" 상상해 보세요!',
      },
    ],
    recommendedTopic: '예술·문화',
    xpReward: 20,
  },
  {
    id: 'bk-career-civicinnovator',
    unitConcept: '5·6단원 자유·사회',
    emoji: '⚖️',
    mentorName: '바른길 공익변호사 & 사회혁신가 멘토',
    title: '공익변호사 · 사회혁신 기획자',
    field: '법률 · 시민사회',
    tagline: '헌법 속 자유권을 지키고 시민과 함께 더 나은 사회 규칙을 만드는 해결사',
    description:
      '북돋움 5·6단원의 헌법 기본권과 "화살표 청년" 이야기처럼, 사람들의 기본 권리와 소수 의견을 보호하고 일상의 불편을 해결하는 공익 캠페인과 법·제도를 만들어요.',
    dailyTasks: [
      '억울하게 자유나 권리를 침해당한 이웃을 도와 법으로 보호하기',
      '시민들의 작은 아이디어를 모아 편리한 공공 정책으로 제안하기',
      '어린이와 시민에게 민주적 토론과 인권의 소중함 알리기',
    ],
    keySkills: ['논리적 문해력', '정의감과 양심', '소수 의견 경청하기'],
    relatedSubjects: ['사회', '국어', '도덕'],
    interview: [
      {
        question: '법이나 사회를 바꾸는 일은 어른들만 할 수 있나요?',
        answer:
          '천만에요! 학급 회의에서 소수 친구의 의견을 귀 기울여 듣고 공정한 규칙을 세우는 여러분의 모습도 이미 훌륭한 사회 참여랍니다!',
      },
      {
        question: '공익변호사에게 가장 중요한 공부 습관은 무엇인가요?',
        answer:
          '글쓴이의 주장과 근거를 정확히 파악하며 읽고, 내 생각을 조리 있게 말과 글로 표현하는 국어 문해력이 가장 큰 무기예요!',
      },
    ],
    recommendedTopic: '사회·시사',
    xpReward: 20,
  },
];

// 북돋움 어휘·핵심 개념 기반 십자말풀이 (모든 가로·세로 교차 검증 완료)
export const BUKDODUM_CROSSWORDS: CrosswordPuzzle[] = [
  {
    id: 'bk-cw-1',
    title: '『북돋움』 1~3단원 핵심 개념 십자말풀이',
    description: '행복 · 아름다움 · 생태 단원에서 배운 핵심 어휘를 가로·세로 빈칸에 채워 보세요!',
    rows: 5,
    cols: 5,
    xpReward: 25,
    clues: [
      {
        number: 1,
        direction: 'across',
        row: 0,
        col: 0,
        answer: '생태계',
        clue: '살아 있는 생물들과 그들이 살아가는 환경이 서로 연결되어 이루어진 큰 시스템',
        category: '3단원 생태',
        sourceHint: '3단원 1단계 본문 핵심어',
      },
      {
        number: 2,
        direction: 'down',
        row: 0,
        col: 0,
        answer: '생산자',
        clue: '식물처럼 햇빛을 이용해 스스로 양분을 만드는 생물 요소',
        category: '3단원 생태',
        sourceHint: '3단원 1단계 (다) 문단',
      },
      {
        number: 3,
        direction: 'across',
        row: 2,
        col: 0,
        answer: '자유',
        clue: '남에게 구속받지 않고 자기 의사대로 행동하며 스스로 책임지는 것',
        category: '5단원 자유',
        sourceHint: '5단원 1단계 국어사전 풀이',
      },
      {
        number: 4,
        direction: 'down',
        row: 1,
        col: 4,
        answer: '나다움',
        clue: '"아름답다(아·我답다)"의 어원처럼 나 자신을 가장 잘 표현하는 고유한 모습',
        category: '2단원 아름다움',
        sourceHint: '2단원 3단계 어원 이야기',
      },
      {
        number: 5,
        direction: 'across',
        row: 3,
        col: 2,
        answer: '즐거움',
        clue: '어린이들이 행복을 느끼는 여러 순간에서 공통으로 찾아볼 수 있는 마음 상태',
        category: '1단원 행복',
        sourceHint: '1단원 1단계 (가) 지문',
      },
      {
        number: 6,
        direction: 'across',
        row: 4,
        col: 0,
        answer: '관점',
        clue: '사물이나 현상을 관찰할 때 그 사람이 보고 생각하는 태도나 방향 (볼 관·점 점)',
        category: '1단원 행복',
        sourceHint: '1단원 2단계 (가) 지문',
      },
    ],
  },
  {
    id: 'bk-cw-2',
    title: '『북돋움』 4~6단원 핵심 개념 십자말풀이',
    description: '관계 맺기 · 자유와 책임 · 개인과 사회 단원의 어휘를 복습해 보세요!',
    rows: 5,
    cols: 5,
    xpReward: 25,
    clues: [
      {
        number: 1,
        direction: 'across',
        row: 0,
        col: 0,
        answer: '공감',
        clue: '다른 사람의 입장이 되어 그 사람의 감정을 이해하고 함께 느끼는 능력',
        category: '4단원 관계 맺기',
        sourceHint: '4단원 2단계 세 가지 공감',
      },
      {
        number: 2,
        direction: 'down',
        row: 0,
        col: 0,
        answer: '공존',
        clue: '다양한 생물이나 사람들이 서로 도우며 한 세계에서 함께 살아가는 것',
        category: '3단원 생태',
        sourceHint: '3단원 생물다양성 설명',
      },
      {
        number: 3,
        direction: 'down',
        row: 0,
        col: 3,
        answer: '다수결',
        clue: '의견이 나뉠 때 더 많은 사람이 찬성하는 쪽으로 결정하는 의사결정 방법',
        category: '6단원 개인과 사회',
        sourceHint: '6단원 3단계 민주적 의사결정',
      },
      {
        number: 4,
        direction: 'across',
        row: 2,
        col: 2,
        answer: '연결',
        clue: '버지니아 울프의 명언 "행복은 다른 사람과의 ○○에서 비롯된다"',
        category: '1·3단원',
        sourceHint: '1단원 명언 & 3단원 생태계 고리',
      },
      {
        number: 5,
        direction: 'down',
        row: 3,
        col: 0,
        answer: '주체',
        clue: '자동인형이 아니라 내 삶의 주인이 되는 사람 (○○성을 지닌 존재)',
        category: '6단원 개인과 사회',
        sourceHint: '6단원 1단계 개인의 주체성',
      },
      {
        number: 6,
        direction: 'down',
        row: 3,
        col: 4,
        answer: '양심',
        clue: '기게스의 반지 이야기에서 우리 마음속 감시 카메라 역할을 하는 바른 마음',
        category: '5단원 자유와 책임',
        sourceHint: '5단원 2단계 자유의 한계',
      },
      {
        number: 7,
        direction: 'across',
        row: 4,
        col: 2,
        answer: '배려심',
        clue: '내적인 아름다움과 건강한 관계를 꽃피우는, 남을 보살피고 도와주려는 마음',
        category: '2·4단원',
        sourceHint: '2단원 내적 아름다움 & 4단원 관계',
      },
    ],
  },
];

