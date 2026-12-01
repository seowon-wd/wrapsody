import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { asset, Illustration } from '../components/ui'
import { enter, myNickname, supabase } from '../lib/supabase'

export default function Join() {
  const { code = '' } = useParams()
  const nav = useNavigate()
  const [name, setName] = useState<string | null | undefined>(undefined) // undefined=불러오는 중, null=잘못된 코드
  const [nickname, setNickname] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    myNickname().then(setNickname)
    // 미리보기 RPC는 로그인 사용자만 호출 가능하므로 익명 세션을 먼저 만든다
    ;(async () => {
      const { data: s } = await supabase.auth.getSession()
      if (!s.session) await supabase.auth.signInAnonymously()
      const { data } = await supabase.rpc('group_preview', { code })
      setName((data as string | null) ?? null)
    })()
  }, [code])

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await enter(nickname)
      const { data, error } = await supabase.rpc('join_group', { code })
      if (error) throw error
      nav(`/g/${data}`, { replace: true })
    } catch {
      setError('들어가지 못했어요. 다시 시도해 주세요')
      setBusy(false)
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col px-4 pt-10 pb-8">
      <img src={asset('logo/logo-wordmark.svg')} alt="Wrapsody" className="h-12 w-auto self-start" />
      {name === undefined ? (
        <p className="mt-10 text-ink/60">초대장을 여는 중…</p>
      ) : name === null ? (
        <div className="mt-8 flex flex-col items-center text-center">
          <Illustration name="error-invite" className="w-48" />
          <h1 className="mt-4 font-display text-2xl">코드를 다시 확인해 주세요</h1>
          <p className="mt-1 text-ink/70">초대 코드 {code}에 맞는 그룹이 없어요.</p>
          <Link to="/" className="btn btn-ghost mt-6">처음으로</Link>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-8 flex flex-col gap-3">
          <p className="text-ink/70">초대받은 그룹</p>
          <h1 className="-mt-2 font-display text-[2rem] leading-tight">{name}</h1>
          <label className="mt-4 flex flex-col gap-1.5">
            <span className="font-semibold">닉네임</span>
            <input className="field" value={nickname} onChange={(e) => setNickname(e.target.value)} maxLength={12} placeholder="친구들이 알아볼 이름" autoFocus />
          </label>
          {error && <p role="alert" className="text-sm font-semibold text-cranberry">{error}</p>}
          <button className="btn btn-primary mt-2" disabled={busy || !nickname.trim()}>
            {busy ? '들어가는 중…' : '참여하기'}
          </button>
        </form>
      )}
    </main>
  )
}
