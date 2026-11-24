# 쏙독 (SSOKDOK) - 초등 고학년 아침 독서·문해력 게이미피케이션 웹앱

초등 고학년(4~6학년)이 아침 독서 시간이나 가정에서 하루 5~10분 내외로 문해력과 배경지식을 기를 수 있도록 설계된 교양 매거진 + 게이미피케이션 웹 애플리케이션입니다.

## 주요 기능
1. **홈 / 오늘의 쏙독 루틴 대시보드**
   - 연속 학습일(Streak), 오늘의 XP/목표 달성 게이지, 레벨 및 배지 시스템
   - 읽기 난이도(`4학년(기초)`, `5학년(표준)`, `6학년(심화)`) 및 관심 주제 선택
   - AI/이력 기반 맞춤형 학습 로드맵 추천 및 학생 누적 학습 리포트
2. **수준별 지문 읽기 · 어휘/한자어/비유 · 맥락 퀴즈**
   - 신문 기사, 소설·문학, 비문학, 교과 융합 지문 제공
   - 지문 내 하이라이트된 어휘·한자어(어원 포함)·비유 표현 클릭 시 즉시 뜻풀이 제공
   - 객관식, OX, 단답형 다유형 퀴즈 및 즉각 해설
3. **교과 연계 상식 코너**
   - 과학, 사회, 예술, 융합 상식 카드 및 미니 확인 퀴즈
4. **생각 키우는 토론 거리**
   - 시사·디지털 시민성·환경 주제 찬반 투표 집계 및 학생 의견 작성/조회
5. **진로 및 직업 탐구**
   - 미래 직업 소개(하는 일, 핵심 역량, 연계 교과) 및 탐구 기록
6. **미니게임: 십자말풀이**
   - 학습한 어휘·상식을 바탕으로 가로/세로 열쇠를 보고 채우는 한국어 십자말풀이
7. **OpenAI API & Firebase Firestore 연동 (안전한 Fallback 내장)**
   - `.env` 미설정 시에도 로컬 데모 모드(`localStorage`)와 스마트 규칙 기반 추천으로 중단 없이 동작

## 로컬 실행 방법
```bash
npm install
cp .env.example .env
npm run dev
```

## 환경 변수 설정 (`.env` 또는 Vercel Environment Variables)
`.env.example` 파일을 참고하여 아래 값을 설정하세요.
- `VITE_OPENAI_API_KEY`: OpenAI API 키 (맞춤형 지문 생성 및 AI 로드맵 추천)
- `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`: Firebase Firestore 연동 설정

## 프로젝트 구조
- `src/types/ssokdok.ts`: 학생 프로필, 지문, 퀴즈, 학습 로그, 토론, 진로, 십자말풀이 타입 정의
- `src/data/sampleData.ts`: 초등 고학년 눈높이 큐레이션 샘플 데이터
- `src/services/firebaseService.ts`: Firebase Firestore 및 `localStorage` 하이브리드 데이터 저장 레이어
- `src/services/openaiService.ts`: OpenAI API 맞춤형 지문/추천 호출 및 Fallback 로직
- `src/components/`: 코너별 UI 컴포넌트 (`DashboardView`, `ReadingView`, `TriviaView`, `DebateView`, `CareerView`, `CrosswordView`, `HeaderNav`, `SettingsModal`)
