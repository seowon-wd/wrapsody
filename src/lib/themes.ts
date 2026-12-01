export const THEMES = [
  { title: '보자기 포장', hint: '천 한 장으로 묶어보기' },
  { title: '재활용 재료만', hint: '신문지, 종이봉투, 끈 등' },
  { title: '리본 없이', hint: '접기만으로 포인트 주기' },
  { title: '한 가지 색', hint: '모든 재료를 한 색으로' },
  { title: '자연 소재', hint: '솔방울, 나뭇잎, 마른 꽃' },
  { title: '책 모양으로', hint: '선물을 책처럼 보이게' },
  { title: '손글씨 포장지', hint: '포장지에 직접 쓰거나 그리기' },
  { title: '줄무늬만', hint: '스트라이프 재료로만' },
  { title: '사탕 모양', hint: '양끝을 비틀어 묶기' },
  { title: '종이 한 장', hint: '테이프 없이 접어서 고정' },
  { title: '빈티지 무드', hint: '오래된 종이, 레이스, 노끈' },
  { title: '가장 작은 상자', hint: '손바닥보다 작게' },
  { title: '가장 큰 상자', hint: '집에 있는 제일 큰 상자로' },
  { title: '물방울 무늬', hint: '도트로 가득 채우기' },
  { title: '받는 사람 닮게', hint: '그 사람이 떠오르는 포장' },
  { title: '음악 테마', hint: '악보, 음표, 좋아하는 노래' },
  { title: '겨울 풍경', hint: '눈, 나무, 하얀 색감' },
  { title: '반짝이 한 스푼', hint: '딱 한 군데만 반짝이게' },
  { title: '종이봉투 변신', hint: '쇼핑백을 새 포장으로' },
  { title: '매듭 장인', hint: '리본 매듭 하나에 집중' },
  { title: '레트로 신문', hint: '신문지와 빨간 끈' },
  { title: '과자 상자 재활용', hint: '먹고 남은 상자 꾸미기' },
  { title: '두 가지 색', hint: '대비되는 두 색만' },
  { title: '포장 속 포장', hint: '열면 또 나오는 상자' },
  { title: '모양이 이상한 선물', hint: '둥글거나 길쭉한 것 포장하기' },
  { title: '스티커 장식', hint: '스티커로만 꾸미기' },
  { title: '털실과 뜨개', hint: '실로 감거나 뜨개 장식' },
  { title: '흑백', hint: '검정과 흰색만' },
  { title: '편지 붙이기', hint: '짧은 카드를 포장에 더하기' },
  { title: '한 해의 마무리', hint: '올해를 담은 포장' },
]

const BASE = Date.UTC(2026, 11, 1) // 2026-12-01이 0번 주제

/** 한국 시간 기준 오늘 날짜 'YYYY-MM-DD' */
export const seoulToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' }).format(new Date())

export function themeFor(date: string) {
  const days = Math.round((Date.parse(date) - BASE) / 86_400_000)
  return THEMES[((days % THEMES.length) + THEMES.length) % THEMES.length]
}

export const getTodayTheme = () => themeFor(seoulToday())

/** '2026-12-02' → '12월 2일' */
export const formatDate = (date: string) => {
  const [, m, d] = date.split('-').map(Number)
  return `${m}월 ${d}일`
}
