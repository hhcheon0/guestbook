# PRD – 학과 방명록 서비스 (대학생 대상)

---

## 1. 개요

- **서비스명(가칭)**: 우리 학과 방명록
- **대상 사용자**: 대학생 (학부 재학생 중심)
- **플랫폼**: 모바일 웹 우선 (Responsive Web, Desktop 대응)
- **목적**: 학과/수업/프로젝트 단위로 학생들이 간단히 메시지를 남기고 추억을 공유하는 방명록 서비스
    
---

## 2. 5W1H

| 구분 | 내용 |
|------|------|
| Who | 대학생(학부생), 조교, 담당교수 등 학과 관련 구성원 |
| What | 학과/수업 단위 방명록 게시판 서비스 (메시지 작성, 열람, 좋아요) |
| Why | 학기/수업/프로젝트별로 추억과 피드백을 손쉽게 남기고 공유하기 위함 |
| When | 수업 종료 시기, 프로젝트 종료 시기, OT·행사 등 특정 이벤트 이후 상시 사용 |
| Where | 모바일 웹 중심 (브라우저 접속), 필요 시 데스크톱에서도 사용 가능 |
| How | 학교 이메일 기반 계정/학과 인증 → 학과 방명록 방 입장 → 메시지 작성/열람/좋아요 |
    
---
    
## 3. 주요 목표 및 KPI
    
### 3.1 목표

1. 학과 단위로 쉽게 개설 가능한 방명록 제공
2. 학생들이 모바일에서 직관적으로 메시지를 남길 수 있는 UI/UX
3. 간단한 인증과 학과 분리를 통한 최소한의 프라이버시 제공
    
### 3.2 KPI (초기 3개월 기준)
    
- 가입 사용자 수: 1개 학과 기준 10명 이상
- 학과당 등록 메시지 수: 30개 이상
- 1인당 평균 작성 메시지 수: 3개 이상
- 재방문율: 50% 이상 (1회 이상 재접속)
    
---
    
## 4. 주요 사용자 시나리오

1. **학과 학생 A**
   - 학교 이메일로 회원가입
   - 본인 학과 선택
   - 학과 방명록에서 종강 소감 메시지 작성
   - 친구들의 메시지에 좋아요 남김
   - 나중에 접속해 본인이 쓴 글만 모아서 확인

2. **조교/교수 B**
   - 동일한 학과로 로그인
   - 학생들이 남긴 메시지를 스크롤로 확인
   - 마음에 드는 메시지에 좋아요
    
---
    
## 5. 기능 상세 정의
    
### 5.1 공통 UI/레이아웃

이미지 참고 UI 구조(모바일):

- 상단 앱바
  - 좌측: 햄버거 메뉴 아이콘 (추후 메뉴 확장용)
  - 중앙: 타이틀 `우리 반 방명록` (학과명 또는 방명록명)
  - 우측: 알림(벨) 아이콘 (MVP에는 더미 또는 비활성, 추후 확장)
- 상단 탭 영역
  - `전체 글` / `내 글` 탭 (Segmented control 형태)
- 콘텐츠 영역
  - 카드형 리스트: 아바타 아이콘, 작성자명, 작성일, 내용, 좋아요 아이콘+카운트
- 하단 입력 영역 (고정)
  - 입력 필드: placeholder `메시지를 입력하세요...`
  - 오른쪽 버튼: `등록`
    
---
    
### 5.2 인증/회원 관리

#### 5.2.1 요구사항

- 학생은 이메일 기반 회원가입 및 로그인
- 학교 이메일(예: *@univ.ac.kr) 검증 옵션 (MVP에서는 도메인 제한 설정 값으로 관리)
- 로그인 상태 유지 (JWT/세션, Supabase Auth 사용)
- 사용자 프로필:
  - `display_name` (닉네임 또는 이름)
  - `avatar_url` (기본 아바타 제공, 직접 업로드는 후순위)
  - `department_id` (필수)
    
#### 5.2.2 플로우

1. 첫 방문 시 로그인 페이지로 리다이렉트
2. 이메일 + 비밀번호 회원가입
3. 이메일 인증(Optional, Supabase 설정에 따라)
4. 최초 로그인 시 `학과 선택` 화면으로 이동
5. 학과 선택 완료 후 방명록 메인 화면으로 이동
    
#### 5.2.3 예외/에러
    
- 비밀번호 또는 이메일 오류 → 표준 에러 메시지
- 인증되지 않은 이메일 → 안내 메시지 + 재발송 기능(Optional)
    
---
    
### 5.3 학과/방 관리
    
#### 5.3.1 요구사항

- 한 사용자는 **하나의 학과**에 소속 (MVP)
- 학과 목록은 사전 정의(Seed Data) 또는 간단한 Admin 페이지로 관리
- 동일 학과 사용자들이 같은 방명록을 공유
    
#### 5.3.2 기능

- `학과 선택 화면`
  - 드롭다운 혹은 검색형 리스트
  - 선택 후 저장 → 이후 앱 진입 시 자동으로 해당 학과 방명록으로 이동
- 사용자 프로필의 `department_id` 변경 가능 (설정 페이지에서)
    
---
    
### 5.4 방명록 게시글
    
#### 5.4.1 기능 개요
    
- 학과 단위 방명록에 텍스트 메시지 작성, 조회, 수정/삭제(본인만)
- 이미지 첨부는 제외 (텍스트 기반만)
    
#### 5.4.2 상세 스펙
    
- 필드 구조:
      - `id`: PK
      - `department_id`: 학과 FK
      - `author_id`: 작성자 user_id
      - `content`: 텍스트 (최대 500자)
      - `created_at`: UTC 타임스탬프
      - `updated_at`: 타임스탬프
      - `like_count`: 캐시용 정수 (Supabase trigger 또는 함수로 관리)
    
- 제약 조건:
  - `content` 공백/빈 문자열 금지
  - 최대 글자 수: 500자 (클라이언트·서버 둘 다 체크)
    
- 기능:
  1. **작성**
     - 하단 입력창에 내용 입력 후 `등록` 버튼
     - 전송 성공 시 리스트 최상단에 새 카드 삽입
     - 입력창 내용 초기화
  2. **수정**
     - 카드의 옵션 메뉴(… 버튼, MVP에서는 생략 가능)에서 `수정` 선택
     - 하단 입력 영역 또는 모달에서 내용 수정 후 저장
  3. **삭제**
     - 동일 옵션에서 `삭제` 선택 → 확인 다이얼로그 후 삭제
  4. **정렬**
     - 기본: `created_at` DESC (최신 글 상단)
    
---
    
### 5.5 좋아요(Heart) 기능
    
#### 5.5.1 기능 개요
    
- 각 게시글 오른쪽 하단에 하트 아이콘 + 숫자
- 사용자는 게시글 당 1회 좋아요, 다시 누르면 취소(토글)
    
#### 5.5.2 상세 스펙
    
- 필드 구조:
  - `id`: PK
  - `post_id`: FK (방명록 글)
  - `user_id`: FK (좋아요한 사용자)
  - `created_at`: 타임스탬프
    
- 로직:
  - 좋아요 버튼 클릭 시:
    - 존재하지 않으면 레코드 생성, `like_count` +1
    - 존재하면 레코드 삭제, `like_count` -1
  - 낙관적 업데이트(Optimistic UI) 적용:
    - 클라이언트에서 즉시 숫자 변경 후 API 실패 시 롤백
    
---
    
### 5.6 리스트 필터 (전체 글 / 내 글)
    
#### 5.6.1 기능 개요
    
- 상단 탭으로 리스트 필터
  - `전체 글`: 학과 내 모든 게시글 (기본)
  - `내 글`: 현재 로그인 사용자의 게시글만
    
#### 5.6.2 동작
    
- 탭 전환 시 API 요청 파라미터 변경:
  - `전체 글`: `where department_id = currentDept`
  - `내 글`: `where department_id = currentDept and author_id = currentUser`
- 탭 상태는 URL Query 또는 클라이언트 상태로 관리 (예: `?tab=mine`)
    
---
    
### 5.7 알림 아이콘 (MVP 수준)
    
- 상단 우측 벨 아이콘
- MVP: 눌러도 별 동작 없음 또는 "준비 중" 토스트
- 확장 계획: 나중에 좋아요/댓글/공지 알림 기능으로 확장 가능
    
---
    
### 5.8 설정/프로필 

- 간단한 `내 정보` 페이지
  - `display_name` 수정
  - 학과 변경
  - 로그아웃 버튼
    
---
    
## 6. UX Flow
    
### 6.1 전체 플로우 개요
    
1. **앱 진입**
   - 비로그인: 로그인 페이지로
   - 로그인 & 학과 설정됨: 방명록 메인으로
   - 로그인 & 학과 미설정: 학과 선택 화면으로
    
2. **로그인 플로우**
   1. 이메일/비밀번호 입력
   2. 로그인 성공 시 학과 여부 체크
   - 미설정 → 학과 선택
   - 설정됨 → 방명록 메인
    
3. **방명록 사용 플로우**
   1. 방명록 메인 화면 진입
   2. 상단 탭 `전체 글` 기본 선택
   3. 리스트 스크롤로 다른 사용자 메시지 확인
   4. 하트 클릭으로 좋아요
   5. 하단 입력창에 메시지 작성 → `등록` → 리스트 상단에 추가
    
4. **내 글만 보기**
   1. 상단 탭에서 `내 글` 선택
   2. 본인이 작성한 카드만 필터링
   3. (옵션) 카드 옵션에서 수정/삭제 수행
    
---
    
## 7. 데이터 모델 (Supabase)
    
### 7.1 테이블 설계
    
#### 7.1.1 `profiles`

- 설명: Supabase `auth.users` 와 1:1 매핑되는 유저 프로필
- 컬럼:
  - `id`: UUID, PK, `auth.users.id`와 동일
  - `email`: text, unique
  - `display_name`: text, not null
  - `avatar_url`: text, nullable
  - `department_id`: integer, FK -> `departments.id`, not null
  - `created_at`: timestamptz, default now()
  - `updated_at`: timestamptz
    
#### 7.1.2 `departments`
    
- 컬럼:
  - `id`: serial, PK
  - `name`: text, not null (예: "컴퓨터공학과")
  - `code`: text, unique (예: "CSE")
  - `created_at`: timestamptz
    
#### 7.1.3 `posts`
    
- 컬럼:
  - `id`: bigint, PK
  - `department_id`: integer, FK -> `departments.id`
  - `author_id`: UUID, FK -> `profiles.id`
  - `content`: text, not null
  - `like_count`: integer, default 0
  - `created_at`: timestamptz, default now()
  - `updated_at`: timestamptz
    
- 인덱스:
  - `idx_posts_department_created_at` (`department_id`, `created_at` DESC)
  - `idx_posts_author` (`author_id`)
    
#### 7.1.4 `post_likes`
    
- 컬럼:
  - `id`: bigint, PK
  - `post_id`: bigint, FK -> `posts.id`
  - `user_id`: UUID, FK -> `profiles.id`
  - `created_at`: timestamptz, default now()
    
  - 제약:
    - Unique (`post_id`, `user_id`)
    
    ---
    
    ## 9. API / 서비스 레이어 (Next.js + Supabase)
    
    > API는 Next.js Route Handlers 또는 서버 컴포넌트에서 Supabase 클라이언트를 직접 호출하는 방식으로 구현.
    
    ### 8.1 Auth
    
    - Supabase Auth 사용
    - 클라이언트:
      - `supabase.auth.signUp({ email, password })`
      - `supabase.auth.signInWithPassword({ email, password })`
    - 미들웨어:
      - 보호 라우트에 대해 세션 체크 후 없으면 `/login`으로 리다이렉트
    
    ### 8.2 게시글 관련
    
    #### 8.2.1 리스트 조회
    
    - 함수 예:
      - `getPosts(departmentId, { filterMine, limit, cursor })`
    - 파라미터:
      - `departmentId`: number
      - `filterMine`: boolean
      - `limit`: number, 기본 20
      - `cursor`: `created_at` 기반 페이지네이션
    - 쿼리 예:
      - `from('posts').select('*, profiles(display_name, avatar_url)').eq('department_id', departmentId)...`
    
    #### 8.2.2 글 작성
    
    - 입력:
      - `content`: string
    - 검증:
      - 공백/500자 초과 체크
    - 삽입:
      - `from('posts').insert({ department_id, author_id, content })`
    
    #### 8.2.3 글 수정/삭제
    
    - 수정:
      - 작성자 본인인지 확인 (`author_id == currentUser.id`)
      - `update({ content, updated_at })`
    - 삭제:
      - 동일 권한 체크 후 `delete()`
    
    ### 8.3 좋아요
    
    - 토글 함수:
      - 존재 여부 확인 → insert or delete
      - Supabase RPC 또는 서버 함수로 구현
    - `like_count` 관리:
      - 트리거:
        - `AFTER INSERT ON post_likes` → `posts.like_count = like_count + 1`
        - `AFTER DELETE ON post_likes` → `posts.like_count = like_count - 1`
    
    ---
    
    ## 9. 기술 스택 및 아키텍처
    
    ### 9.1 프론트엔드
    
    - **프레임워크**: Next.js (최신 LTS, App Router 기준)
    - **언어**: TypeScript
    - **스타일링**:
      - Tailwind CSS 또는 styled-components (팀 합의)
      - 모바일 퍼스트 레이아웃
    - **상태 관리**:
      - React Query (TanStack Query)로 Supabase 연동 데이터 캐싱
      - 간단한 UI 상태는 React useState
    
    ### 9.2 백엔드/DB
    
    - **Supabase**
      - Auth (이메일/비밀번호)
      - Postgres DB
      - Row Level Security(RLS) 적용
        - `posts`: `department_id`가 사용자 `department_id`와 같은 경우만 CRUD 허용
        - `post_likes`: 동일
    - **API**
      - Next.js Route Handlers(`/api/*`)에서 Supabase 서비스 래핑
    
    ### 9.3 배포 & CI/CD
    
    - **GitHub**
      - main / develop 브랜치 전략
      - PR 체커: Lint, Type Check
    - **Vercel**
      - main 브랜치 → Production
      - 기타 브랜치 → Preview Deployment
    - 환경 변수 (Vercel Project Settings):
      - `NEXT_PUBLIC_SUPABASE_URL`
      - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
      - `SUPABASE_SERVICE_ROLE_KEY`(제외)
    
    ---
    
    ## 10. 비기능 요구사항
    
    - **성능**
      - 리스트 페이지 로딩: 2초 이내 (모바일 네트워크 기준)
      - 첫 렌더 시 20개까지 불러오고 무한 스크롤(또는 "더 보기") 적용
    - **보안**
      - RLS 필수 적용
      - HTTPS 기본 (Vercel)
    - **로그/모니터링**
      - Supabase 로그 활용
      - 필요시 간단한 클라이언트 에러 로깅 (예: Sentry, 후순위)
    
    ---
    
    ## 11. MVP 범위 요약
    
    **MVP에서 반드시 구현**
    
    1. 이메일/비밀번호 기반 Auth
    2. 학과 선택 및 변경
    3. 학과별 방명록 리스트
    4. 방명록 작성/수정/삭제(본인)
    5. 좋아요 기능
    6. 전체 글 / 내 글 탭 필터
    7. 모바일 중심 UI (이미지 참고 형태의 카드 리스트 + 하단 입력창)
    
    **차기 버전 후보**
    
    - 이미지/스티커 추가
    - 댓글 기능
    - 알림 시스템 (벨 아이콘 연동)
    - 다수 학과 참여 기능 (여러 학과/수업 방 관리)