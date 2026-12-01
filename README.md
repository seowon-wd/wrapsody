# Wrapsody

친구들과 매일 하나씩, 선물 포장 챌린지. 기획은 [docs/plan.md](docs/plan.md), 에셋 규칙은 [docs/asset-design.md](docs/asset-design.md).

배포 주소: https://nonamegcbd.github.io/wrapsody/

## 처음 한 번 설정

1. **Supabase 프로젝트** 만들기
   - SQL Editor에 `supabase/migrations/0001_init.sql` 전체를 붙여 넣고 실행 (테이블, RLS, RPC, `wraps` 버킷)
   - Authentication → Sign In / Providers → **Allow anonymous sign-ins** 켜기
   - Authentication → URL Configuration → Site URL과 Redirect URL에 `https://nonamegcbd.github.io/wrapsody/` 추가
2. **로컬 실행**
   ```sh
   cp .env.example .env.local   # URL과 anon key 입력
   npm install
   npm run dev                  # http://localhost:5173/wrapsody/
   ```
3. **GitHub Pages**
   - Settings → Secrets and variables → Actions에 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` 등록
   - Settings → Pages → Source: **GitHub Actions**
   - `main`에 푸시하면 `.github/workflows/deploy.yml`이 빌드, 배포

> anon key는 공개 키라 괜찮지만 service role key는 절대 넣지 않는다.

## 에셋 교체

`public/assets/` 아래 SVG는 임시 제작본이다. Claude Design 결과물을 같은 파일명으로 덮어쓰면 코드 수정 없이 반영된다.
아이콘(`icons/`)은 CSS 마스크로 칠하므로 모양(알파)만 중요하고 색은 무시된다.
