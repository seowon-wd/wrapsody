import { asset } from './ui'

/** 오늘의 주제: 크라프트지 위에 크랜베리 리본이 둘러진 선물 태그 */
export function ThemeCard({ title, hint, label = '오늘의 포장 주제' }: { title: string; hint: string; label?: string }) {
  return (
    <section
      className="relative overflow-hidden rounded-2xl bg-kraft px-5 pt-5 pb-6 pr-16 text-ink"
      style={{ backgroundImage: `url(${asset('illustrations/theme-card-bg.svg')})`, backgroundSize: 'cover' }}
    >
      <span aria-hidden className="absolute inset-y-0 right-8 w-4 bg-cranberry" />
      <img aria-hidden src={asset('logo/logo-symbol.svg')} className="absolute top-3 right-2 h-14 w-14 rotate-12" alt="" />
      <p className="text-sm font-semibold text-forest">{label}</p>
      <h2 className="mt-1 font-display text-[2rem] leading-tight">{title}</h2>
      <p className="mt-1 text-[0.95rem]">{hint}</p>
    </section>
  )
}
