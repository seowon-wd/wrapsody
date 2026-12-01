import { Fragment, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ThemeCard } from '../components/ThemeCard'
import { asset, BlobImage, Illustration, StaffDivider } from '../components/ui'
import { listWraps, type Wrap } from '../lib/db'
import { formatDate, getTodayTheme, seoulToday, themeFor } from '../lib/themes'

export default function Home() {
  const [wraps, setWraps] = useState<Wrap[] | null>(null)
  const today = seoulToday()

  useEffect(() => {
    listWraps().then(setWraps, () => setWraps([]))
  }, [])

  const doneToday = wraps?.some((w) => w.themeDate === today)

  return (
    <>
      <header className="pt-6 pb-4">
        <img src={asset('logo/logo-wordmark.svg')} alt="Wrapsody" className="h-10 w-auto" />
      </header>

      <ThemeCard {...getTodayTheme()} />

      {wraps && !doneToday && (
        <Link to="/new" className="btn btn-primary mt-4 w-full">오늘의 포장 올리기</Link>
      )}

      {wraps?.length === 0 && (
        <div className="mt-8 flex flex-col items-center text-center">
          <Illustration name="hero-start" className="w-full max-w-[300px]" />
          <p className="mt-4 leading-relaxed">
            매일 바뀌는 주제에 맞춰 선물을 포장하고
            <br />
            사진으로 남겨 보세요.
          </p>
        </div>
      )}

      {!!wraps?.length && (
        <div className="mt-6 flex flex-col gap-8">
          {wraps.map((w, i) => (
            <Fragment key={w.id}>
              {w.themeDate !== wraps[i - 1]?.themeDate && (
                <StaffDivider label={`${w.themeDate === today ? '오늘' : formatDate(w.themeDate)} · ${themeFor(w.themeDate).title}`} />
              )}
              <article>
                <Link to={`/p/${w.id}`} className="block overflow-hidden rounded-2xl bg-mist">
                  <BlobImage blob={w.image} alt={w.caption || '내 포장'} className="aspect-[4/5] w-full object-cover" />
                </Link>
                {w.caption && <p className="mt-3 leading-snug">{w.caption}</p>}
              </article>
            </Fragment>
          ))}
        </div>
      )}
    </>
  )
}
