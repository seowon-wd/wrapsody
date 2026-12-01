import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BlobImage, Illustration } from '../components/ui'
import { listWraps, type Wrap } from '../lib/db'

export default function Me() {
  const [wraps, setWraps] = useState<Wrap[] | null>(null)

  useEffect(() => {
    listWraps().then(setWraps, () => setWraps([]))
  }, [])

  const days = new Set(wraps?.map((w) => w.themeDate)).size

  return (
    <div className="pt-6">
      <h1 className="font-display text-2xl">내 기록</h1>
      <p className="mt-1 text-ink/70">
        참여한 날 <strong className="font-display text-2xl text-cranberry">{days}</strong>일
      </p>

      {wraps?.length === 0 ? (
        <div className="mt-12 flex flex-col items-center text-center">
          <Illustration name="empty-me" className="w-48" />
          <p className="mt-4">아직 저장한 포장이 없어요.</p>
          <Link to="/new" className="btn btn-primary mt-4">첫 포장 올리기</Link>
        </div>
      ) : (
        <ul className="mt-6 grid grid-cols-3 gap-1.5">
          {wraps?.map((w) => (
            <li key={w.id}>
              <Link to={`/p/${w.id}`} className="block overflow-hidden rounded-lg bg-mist">
                <BlobImage blob={w.image} alt={w.caption || '내 포장'} loading="lazy" className="aspect-[4/5] w-full object-cover" />
              </Link>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-8 text-sm leading-relaxed text-ink/60">
        사진은 이 기기의 브라우저에만 저장돼요. 브라우저 데이터를 지우거나 다른 기기에서 열면 보이지 않아요.
      </p>
    </div>
  )
}
