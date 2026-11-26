# 쏙독 (SSOKDOK) - 초등 고학년 아침 독서·문해력 게이미피케이션 웹앱

초등 고학년(4~6학년)이 아침 독서 시간이나 가정에서 하루 5~10분 내외로 문해력과 배경지식을 기를 수 있도록 설계된 교양 매거진 + 게이미피케이션 웹 애플리케이션입니다.

## 주요 기능
1. **Google 로그인 및 학생·교사 권한 자동 분기 (Firebase Authentication)**
   - `VITE_TEACHER_EMAILS`에 등록된 이메일로 Google 로그인 시 `role: 'teacher'` 부여 및 **교사 대시보드** 활성화
   - 일반 계정으로 로그인 시 `role: 'student'` 부여 및 Firestore 학습 이력 실시간 저장
   - 허용되지 않은 계정이 교사 모드 진입 시도 시 접근 차단 및 안내 메시지 표시
2. **학생 학습 과정 실시간 Firestore 저장 (`users/{uid}`, `learningLogs`)**
   - `users/{uid}`: 사용자 정보(`uid`, `email`, `displayName`, `photoURL`, `role`, `lastLoginAt`) 및 누적 `xp`, 연속 학습일 `streak`, 마지막 학습일 `lastStudiedDate`, 완료 지문 수 `completedPassagesCount`, 평균 정답률 `averageAccuracy` 실시간 갱신
   - `learningLogs`: 지문 읽기, 어휘·맥락 퀴즈, 교과 상식, 십자말풀이, 토론 등 단계별(`step`) 점수와 **문항별 선택 답안 및 정오답 상세 내역(`answers`)** 저장
3. **교사용 학생 현황 대시보드 (`role === 'teacher'` 전용)**
   - 전체 학생 목록(이름, 이메일, 누적 XP, 연속 학습일, 완료 지문/활동 수, 평균 정답률) 실시간 조회·검색·정렬
   - 학생 클릭 시 최근 풀이 이력 및 문항별 선택 답안·정오답 상세 패널 제공
4. **초등 친화적 3단계 일일 루틴 & 맞춤형 AI 추천**
   - 1단계(짧은 글 읽기·어휘/한자어/비유) → 2단계(1분 교과 상식) → 3단계(십자말풀이 복습) 및 찬반 토론, 미래 직업 인터뷰

## 환경 변수 설정 (`.env` 및 Vercel Environment Variables)
`.env.example`을 참고해 `.env` 파일(로컬) 및 Vercel Environment Variables(배포)에 아래 항목을 입력합니다.
- `OPENAI_API_KEY`: **서버 전용** OpenAI API 키 (Vercel 서버리스 `/api/openai`에서만 사용되어 브라우저에 노출되지 않음)
```env
OPENAI_API_KEY=
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_TEACHER_EMAILS=teacher1@gmail.com,teacher2@school.kr
```

## 로컬 실행 방법
```bash
npm.cmd install
npm.cmd run dev
```
