import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ImagePicker } from '../components/ImagePicker'
import { ThemeCard } from '../components/ThemeCard'
import { addWrap } from '../lib/db'
import { resizeImage } from '../lib/image'
import { getTodayTheme, seoulToday } from '../lib/themes'

export default function NewPost() {
  const nav = useNavigate()
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [caption, setCaption] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])

  function pick(f: File) {
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setError('')
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const image = await resizeImage(file)
      await addWrap({ id: crypto.randomUUID(), image, caption: caption.trim(), themeDate: seoulToday(), createdAt: Date.now() })
      nav('/')
    } catch {
      setError('저장하지 못했어요. 기기 저장 공간을 확인하고 다시 저장해 주세요')
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4 pt-5">
      <h1 className="font-display text-2xl">포장 올리기</h1>
      <ThemeCard {...getTodayTheme()} />
      <ImagePicker preview={preview} onPick={pick} />
      <label className="flex flex-col gap-1.5">
        <span className="flex justify-between font-semibold">
          한 줄 설명 <span className="font-normal text-ink/60 tabular-nums">{caption.length}/60</span>
        </span>
        <input className="field" value={caption} onChange={(e) => setCaption(e.target.value)} maxLength={60} placeholder="어떤 마음으로 포장했나요?" />
      </label>
      {error && <p role="alert" className="text-sm font-semibold text-cranberry">{error}</p>}
      <button className="btn btn-primary" disabled={!file || busy}>
        {busy ? '저장하는 중…' : error ? '다시 저장하기' : '저장하기'}
      </button>
    </form>
  )
}
