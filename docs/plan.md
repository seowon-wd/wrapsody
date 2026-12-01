# Wrapsody 기획서: 선물 포장 챌린지 웹앱 (Claude Code용)

> 친구들끼리 선물 포장 사진을 올리고, 서로의 포장을 구경하며 반응을 남기는 작은 웹앱.
> 목표: **하루 안에 동작하는 MVP 완성**. 이 문서는 Claude Code가 그대로 구현을 시작할 수 있도록 작성됨.

> **변경 (2026-12-02)**: 백엔드(Supabase) 없이 가는 것으로 결정. 그룹, 피드, 반응은 빼고 오늘의 주제 + 내 포장 기록(브라우저 IndexedDB 저장) + 공유 시트로 보내기만 구현함. 아래 그룹 관련 내용은 나중에 백엔드를 붙일 때 참고용.

---

## 1. 제품 개요

| 항목 | 내용 |
| --- | --- |
| 이름 | **Wrapsody (랩소디)**: wrap + rhapsody, 포장을 작품처럼 즐기는 곳 |
| 한 줄 소개 | 친구들과 그룹을 만들어 매일 바뀌는 포장 주제에 맞춰 포장 사진을 공유하는 앱 |
| 대상 | 서로 아는 친구 3~20명 규모의 소그룹 |
| 플랫폼 | 모바일 우선 반응형 웹 (데스크톱에서도 깨지지 않게) |
| 분위기 | 따뜻하고 귀여운 연말 선물 느낌, 가볍고 부담 없는 놀이 |

### 핵심 사용 흐름
1. 닉네임을 정하고 그룹을 만들거나 초대 코드로 그룹에 들어간다.
2. 홈에서 **오늘의 포장 주제**를 확인한다.
3. 내 포장 사진을 찍어 한 줄 설명과 함께 올린다.
4. 그룹 피드에서 친구들의 포장을 구경하고 이모지 반응을 남긴다.

---

## 2. MVP 범위

### 포함 (오늘 구현)
- **간편 입장**: 회원가입 없이 닉네임만 입력 (Supabase 익명 로그인)
- **그룹**: 그룹 만들기(6자리 초대 코드 자동 생성), 초대 코드로 참여, 초대 링크 복사
- **오늘의 주제**: 날짜별로 미리 정해 둔 주제 목록에서 자동으로 표시 (예: "보자기 포장", "재활용 재료만", "리본 없이")
- **사진 업로드**: 사진 1장 + 한 줄 설명(최대 60자), 오늘의 주제 자동 태그
- **그룹 피드**: 최신순 카드 목록, 날짜/주제별 구분
- **반응**: 이모지 4종(🎁 😍 👏 🎀) 토글, 개수 표시
- **게시물 상세**: 큰 사진, 설명, 작성자, 반응
- **내 기록**: 내가 올린 포장 모아보기(그리드) + 참여한 날 수

### 제외 (나중에)
- 댓글, 투표/랭킹, 알림, 여러 장 업로드, 계정 연동(이메일/소셜), 게시물 수정, 신고 기능
- 위 항목은 데이터 구조만 확장 가능하게 두고 구현하지 않음

### 완료 기준
- [ ] 서로 다른 브라우저 2개로 같은 그룹에 들어가 서로의 게시물과 반응이 보인다
- [ ] 휴대폰 화면(375px)에서 모든 화면이 가로 스크롤 없이 사용 가능하다
- [ ] 사진 업로드부터 피드 노출까지 새로고침 없이 반영된다(업로드 후 피드로 이동 시 최신 글이 맨 위)
- [ ] 다른 그룹의 게시물은 보이지 않는다(RLS로 보장)
- [ ] `main` 브랜치에 푸시하면 GitHub Actions가 자동으로 GitHub Pages에 배포하고, 그 링크로 친구에게 공유할 수 있다

---

## 3. 기술 스택

| 영역 | 선택 | 이유 |
| --- | --- | --- |
| 프레임워크 | Vite + React + TypeScript | GitHub Pages는 정적 파일만 호스팅하므로 서버가 필요 없는 SPA로 구성 |
| 라우팅 | React Router `HashRouter` (`/#/g/abc` 형태) | Pages에서 새로고침이나 초대 링크로 바로 들어와도 404가 나지 않음 |
| 스타일 | Tailwind CSS | 디자인 시안을 빠르게 옮기기 좋음 |
| 백엔드 | Supabase (Postgres, Auth, Storage) | 별도 서버 없이 브라우저에서 바로 인증, DB, 이미지 저장 |
| 인증 | Supabase Anonymous Sign-in | 닉네임만으로 입장 |
| 이미지 | Supabase Storage `wraps` 버킷, 업로드 전 브라우저에서 긴 변 1600px로 리사이즈 + JPEG 품질 0.8 | 용량 절약 |
| 배포 | GitHub Pages + GitHub Actions | `main`에 푸시하면 자동 빌드, 배포 |

> 모든 데이터 처리는 브라우저에서 Supabase로 직접 하고, 접근 제어는 전부 RLS로 보장한다. 서버 코드는 없다.

### 환경 변수
```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```
- 로컬: `.env.local` (커밋하지 않음, `.gitignore`에 포함)
- 배포: GitHub 저장소 Settings → Secrets and variables → Actions에 같은 이름으로 등록, 빌드 단계에서 주입
- anon key는 브라우저에 노출되는 공개 키라 괜찮지만, **service role key는 절대 넣지 않는다**

### GitHub Pages 설정
- `vite.config.ts`의 `base`를 저장소 이름으로 설정 (`base: '/wrapsody/'`, 저장소 이름은 `wrapsody`)
- 저장소 Settings → Pages → Source를 **GitHub Actions**로 선택
- 워크플로 `.github/workflows/deploy.yml`: `main` 푸시 시 `npm ci` → `npm run build` → `actions/upload-pages-artifact`(dist) → `actions/deploy-pages`
- Supabase Auth 설정의 Site URL과 Redirect URL에 Pages 주소(`https://<아이디>.github.io/wrapsody/`)를 추가

---

## 4. 데이터 구조

```sql
-- 사용자 프로필 (auth.users와 1:1)
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 1 and 12),
  created_at timestamptz default now()
);

-- 그룹
create table groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 20),
  invite_code text not null unique,          -- 6자리 대문자+숫자
  created_by uuid references profiles(id),
  created_at timestamptz default now()
);

-- 그룹 멤버
create table group_members (
  group_id uuid references groups(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  joined_at timestamptz default now(),
  primary key (group_id, user_id)
);

-- 포장 게시물
create table posts (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references groups(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  image_path text not null,                  -- storage 경로
  caption text check (char_length(caption) <= 60),
  theme_date date not null,                  -- 어떤 날의 주제에 올렸는지
  created_at timestamptz default now()
);

-- 반응
create table reactions (
  post_id uuid references posts(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  emoji text not null check (emoji in ('gift','love','clap','ribbon')),
  created_at timestamptz default now(),
  primary key (post_id, user_id, emoji)
);
```

### 오늘의 주제
DB 대신 코드 상수로 관리: `src/lib/themes.ts`에 30개 정도의 주제 배열을 두고, `기준일로부터 지난 일수 % 배열 길이`로 오늘 주제를 고른다. 날짜 기준은 한국 시간(Asia/Seoul).

```ts
export const THEMES = [
  { title: "보자기 포장", hint: "천 한 장으로 묶어보기" },
  { title: "재활용 재료만", hint: "신문지, 종이봉투, 끈 등" },
  { title: "리본 없이", hint: "접기만으로 포인트 주기" },
  { title: "한 가지 색", hint: "모든 재료를 한 색으로" },
  { title: "자연 소재", hint: "솔방울, 나뭇잎, 마른 꽃" },
  // ... 총 30개
];
```

### 보안 규칙 (RLS)
- `profiles`: 본인만 생성/수정, 같은 그룹 멤버는 조회 가능
- `groups`: 멤버만 조회. 초대 코드로 참여는 `join_group(code text)` RPC(security definer)로 처리
- `group_members`: 본인 행 삭제(나가기) 가능, 조회는 같은 그룹 멤버만
- `posts`: 같은 그룹 멤버만 조회, 작성은 본인 + 해당 그룹 멤버일 때만, 삭제는 본인만
- `reactions`: 같은 그룹 게시물에만 본인 반응 추가/삭제
- Storage `wraps` 버킷: 경로 `{group_id}/{user_id}/{uuid}.jpg`, 해당 그룹 멤버만 읽기, 본인 폴더에만 쓰기

---

## 5. 화면 구성

경로는 모두 해시 라우팅이다. 실제 주소는 `https://<아이디>.github.io/wrapsody/#/g/abc` 형태가 된다.

| 경로 | 화면 | 주요 요소 |
| --- | --- | --- |
| `#/` | 시작 | 앱 소개 한 줄, 닉네임 입력, "그룹 만들기" / "초대 코드로 들어가기" |
| `#/join/:code` | 초대 링크 진입 | 그룹 이름 미리보기, 닉네임 입력 후 바로 참여 |
| `#/g/:groupId` | 홈 피드 | 상단: 그룹 이름, 초대 버튼 / 오늘의 주제 카드 / 오늘 참여한 친구 아바타 줄 / 게시물 카드 목록(날짜 구분선) / 하단 고정 "포장 올리기" 버튼 |
| `#/g/:groupId/new` | 업로드 | 오늘의 주제 표시, 사진 선택(카메라/앨범), 미리보기, 한 줄 설명, 올리기 버튼 |
| `#/g/:groupId/p/:postId` | 상세 | 큰 사진, 작성자, 주제 태그, 설명, 이모지 반응 4종, 본인 글이면 삭제 |
| `#/g/:groupId/me` | 내 기록 | 닉네임, 참여한 날 수, 내 포장 사진 그리드 |

### 하단 탭 (그룹 안에서)
홈 · 올리기(가운데 강조) · 내 기록

### 빈 상태 / 오류 상태
- 피드가 비었을 때: "아직 아무도 포장하지 않았어요. 첫 번째 선물을 올려볼까요?"
- 잘못된 초대 코드: "코드를 다시 확인해 주세요"
- 업로드 실패: 재시도 버튼

---

## 6. 디자인 가이드 (Claude Design 시안 반영 예정)

> Claude Design으로 만든 시안이 나오면 이 섹션의 색상, 폰트, 컴포넌트 값을 시안 기준으로 교체한다. 시안 이미지는 `design/` 폴더에 넣고 각 화면 구현 시 참고한다.

### 임시 기준값
- 주요 색: 크랜베리 레드 `#C8102E`, 보조: 포레스트 그린 `#1F5F3F`, 배경: 크림 `#FFF8EE`, 글자: `#2B2118`
- 폰트: Pretendard (본문), 제목은 둥근 느낌의 손글씨풍 폰트 1종
- 카드: 둥근 모서리 16px, 옅은 그림자, 사진은 4:5 비율
- 포인트 장식: 리본, 선물 상자 아이콘을 작게 사용(과하지 않게)

### Claude Design에 넣을 화면 설명 (복사해서 사용)

```
친구들끼리 선물 포장 사진을 공유하는 모바일 웹앱을 디자인해줘.
분위기: 따뜻하고 귀여운 연말 선물 느낌. 크림색 배경, 크랜베리 레드와 포레스트 그린 포인트.
기준 화면 폭 375px, 카드형 UI, 둥근 모서리.

화면 1. 시작 화면: 앱 이름 "Wrapsody", 한 줄 소개, 닉네임 입력칸, "그룹 만들기" 버튼, "초대 코드로 들어가기" 버튼.
화면 2. 홈 피드: 상단에 그룹 이름과 초대 버튼, 그 아래 "오늘의 포장 주제" 카드(주제 이름 + 짧은 힌트), 오늘 참여한 친구들의 동그란 아바타 줄, 그 아래 포장 사진 카드 목록(사진 4:5, 닉네임, 한 줄 설명, 이모지 반응 🎁😍👏🎀 개수). 하단 탭: 홈, 가운데 강조된 올리기 버튼, 내 기록.
화면 3. 업로드: 오늘의 주제 표시, 큰 사진 선택 영역(카메라/앨범), 한 줄 설명 입력(60자), "올리기" 버튼.
화면 4. 게시물 상세: 큰 사진, 작성자, 주제 태그, 설명, 크게 누를 수 있는 이모지 반응 버튼 4개.
화면 5. 내 기록: 닉네임, "참여한 날 N일", 내 포장 사진 3열 그리드.
```

---

## 7. 폴더 구조

```
.github/
  workflows/deploy.yml        # main 푸시 → GitHub Pages 배포
docs/
  plan.md                     # 이 문서
design/                       # Claude Design 시안 이미지
src/
  main.tsx                    # HashRouter 설정
  App.tsx                     # 라우트 정의
  pages/
    Start.tsx                 # 시작
    Join.tsx                  # 초대 링크 진입
    group/
      GroupLayout.tsx         # 하단 탭, 멤버 확인
      Feed.tsx                # 홈 피드
      NewPost.tsx             # 업로드
      PostDetail.tsx          # 상세
      Me.tsx                  # 내 기록
  components/                 # ThemeCard, PostCard, ReactionBar, BottomTabs, AvatarRow, ImagePicker
  lib/
    supabase.ts               # 브라우저용 클라이언트
    themes.ts                 # 오늘의 주제 목록 + getTodayTheme()
    image.ts                  # 업로드 전 리사이즈
supabase/
  migrations/0001_init.sql    # 테이블, RLS, join_group RPC, storage 정책
.env.example
README.md                     # 실행 방법, 배포 주소
```

---

## 8. 구현 순서 (Claude Code 작업 단위)

각 단계가 끝나면 실행해서 확인하고 커밋, 푸시한다.

1. **프로젝트 세팅**: GitHub 저장소 생성 후 클론, Vite + React + TypeScript + Tailwind + React Router 설정, `.gitignore`(`.env.local`, `node_modules`, `dist`), `.env.example`, 이 문서를 `docs/plan.md`로 추가
2. **배포 파이프라인 먼저**: `vite.config.ts`의 `base` 설정, `.github/workflows/deploy.yml` 작성, 빈 화면이라도 Pages에 한 번 배포해서 주소가 열리는지 확인
3. **DB 마이그레이션**: 4장의 테이블, RLS 정책, `join_group` RPC, Storage 버킷과 정책 작성
4. **입장 흐름**: 익명 로그인 + 닉네임 저장, 그룹 만들기(초대 코드 생성), 초대 코드/링크(`#/join/:code`)로 참여
5. **오늘의 주제**: `themes.ts`와 `ThemeCard` 컴포넌트(한국 시간 기준)
6. **업로드**: 사진 선택, 리사이즈, Storage 업로드, `posts` 저장 후 피드로 이동
7. **피드와 상세**: 그룹 게시물 최신순 조회, 날짜 구분, 상세 화면, 본인 글 삭제
8. **반응**: 이모지 토글, 낙관적 업데이트
9. **내 기록**: 내 게시물 그리드, 참여한 날 수(`theme_date` 고유 개수)
10. **디자인 반영**: Claude Design 시안 기준으로 색상, 폰트, 간격 정리, 빈 상태/오류 상태
11. **최종 확인**: Pages 주소에서 두 브라우저로 완료 기준 체크, README에 배포 주소 기록

### Git 관리 규칙
- 기본 브랜치는 `main`, `main`에 푸시되면 자동 배포된다
- 하루짜리 작업이라 단계별로 `main`에 바로 커밋, 푸시해도 된다. 큰 변경을 시험할 때만 `feat/...` 브랜치를 쓴다
- 커밋 메시지는 `feat: 업로드 화면`, `fix: 초대 코드 대소문자`, `chore: 배포 워크플로`처럼 종류를 앞에 붙인다
- 비밀 값(`.env.local`, service role key)은 커밋하지 않는다

---

## 9. Claude Code에게 줄 첫 지시문 (예시)

```
docs/plan.md(이 문서)를 읽고, "8. 구현 순서"의 1~3단계를 진행해줘.
GitHub Pages 배포가 먼저 동작하는지 확인하고 싶어.
Supabase 프로젝트 URL과 anon key는 .env.local과 GitHub Actions 시크릿에 내가 넣을게.
각 단계가 끝나면 실행 방법과 확인할 점을 알려주고 커밋, 푸시해줘.
```

---

## 10. 나중에 해볼 것
- 댓글, 주간 베스트 투표
- 연속 참여(스트릭) 배지
- 새 게시물 푸시 알림
- 여러 장 업로드(포장 전/후)
- 연말 결산: 그룹의 한 달 포장 모아보기 콜라주
