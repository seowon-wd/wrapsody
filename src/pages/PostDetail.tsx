import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { BlobImage, Icon } from '../components/ui'
import { deleteWrap, getWrap, type Wrap } from '../lib/db'
import { formatDate, themeFor } from '../lib/themes'

export default function PostDetail() {
  const { id } = useParams()
  const nav = useNavigate()
  const [wrap, setWrap] = useState<Wrap | null | undefined>(undefined)

  useEffect(() => {
    getWrap(id!).then((w) => setWrap(w ?? null), () => setWrap(null))
  }, [id])

  async function remove() {
    if (!wrap || !confirm('이 포장 기록을 삭제할까요? 되돌릴 수 없어요.')) return
    await deleteWrap(wrap.id)
    nav('/', { replace: true })
  }

  /** 공유 시트가 파일을 받으면 공유, 아니면 사진 파일로 내려받기 */
  async function share() {
    if (!wrap) return
    const theme = themeFor(wrap.themeDate)
    const file = new File([wrap.image], `wrapsody-${wrap.themeDate}.jpg`, { type: 'image/jpeg' })
    const text = `오늘의 포장 주제 "${theme.title}"${wrap.caption ? `\n${wrap.caption}` : ''}\n#Wrapsody`
    if (navigator.canShare?.({ files: [file] })) {
      try {
        return await navigator.share({ files: [file], text })
      } catch (e) {
        if ((e as Error).name === 'AbortError') return
      }
    }
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: file.name })
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  const back = (
    <Link to="/" className="-ml-2 grid h-10 w-10 place-items-center rounded-full" aria-label="홈으로 돌아가기">
      <Icon name="icon-back" />
    </Link>
  )

  if (wrap === undefined) return <div className="pt-4">{back}</div>
  if (wrap === null) return <div className="pt-4">{back}<p className="mt-8 text-center">삭제되었거나 없는 기록이에요.</p></div>

  const theme = themeFor(wrap.themeDate)
  return (
    <article className="pt-4">
      <div className="flex items-center justify-between">
        {back}
        <button onClick={remove} className="flex items-center gap-1 rounded-full px-3 py-2 text-sm text-ink/70 hover:text-cranberry">
          <Icon name="icon-trash" size={18} />삭제
        </button>
      </div>
      <BlobImage blob={wrap.image} alt={wrap.caption || '포장 사진'} className="mt-2 aspect-[4/5] w-full rounded-2xl bg-mist object-cover" />
      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-ink/70">{formatDate(wrap.themeDate)}</p>
        <span className="rounded-full bg-forest/10 px-3 py-1 text-sm font-semibold text-forest">#{theme.title}</span>
      </div>
      {wrap.caption && <p className="mt-3 text-lg leading-relaxed">{wrap.caption}</p>}
      <button onClick={share} className="btn btn-primary mt-6 w-full">
        <Icon name="icon-upload" size={20} />친구에게 보내기
      </button>
    </article>
  )
}
