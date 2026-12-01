# Wrapsody

매일 하나씩, 선물 포장 챌린지. 매일 바뀌는 포장 주제(한국 시간 기준)에 맞춰 포장하고 사진으로 기록한다.

배포 주소: https://nonamegcbd.github.io/wrapsody/

## 구조

- 서버, 계정 없음. 정적 사이트 하나(Vite + React + Tailwind, `HashRouter`)
- 사진과 기록은 **이 브라우저의 IndexedDB**에만 저장 (`src/lib/db.ts`). 다른 기기와 동기화되지 않음
- 친구와 나누기는 상세 화면의 "친구에게 보내기": 휴대폰 공유 시트로 사진을 보내고, 공유 시트가 없으면 사진 파일로 내려받음
- 원래 기획(그룹, 피드, 반응)은 [docs/plan.md](docs/plan.md), 에셋 규칙은 [docs/asset-design.md](docs/asset-design.md)

## 실행

```sh
npm install
npm run dev     # http://localhost:5173/wrapsody/
npm test        # 저장소, 주제 계산 자체 점검
```

## 배포

Settings → Pages → Source를 **GitHub Actions**로 두면, `main`에 푸시할 때마다 `.github/workflows/deploy.yml`이 빌드해서 배포한다. 비밀 값은 필요 없다.

## 에셋 교체

`public/assets/` 아래 SVG는 임시 제작본이다. Claude Design 결과물을 같은 파일명으로 덮어쓰면 코드 수정 없이 반영된다.
아이콘(`icons/`)은 CSS 마스크로 칠하기 때문에 모양만 중요하고 색은 무시된다.
