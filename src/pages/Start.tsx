import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { asset, Illustration } from '../components/ui'
import { enter, myId, myNickname, supabase, type Group } from '../lib/supabase'

type Mode = 'idle' | 'create' | 'join'

export default function Start() {
  const nav = useNavigate()
  const [nickname, setNickname] = useState('')
  const [mode, setMode] = useState<Mode>('idle')
  const [value, setValue] = useState('')
  const [groups, setGroups] = useState<Group[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    myNickname().then(setNickname)
    myId().then(async (uid) => {
      if (!uid) return
      const { data } = await supabase.from('group_members').select('groups(id, name, invite_code)').eq('user_id', uid)
      setGroups((data ?? []).flatMap((r) => (r.groups ? [r.groups as unknown as Group] : [])))
    })
  }, [])

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await enter(nickname)
      if (mode === 'create') {
        const { data, error } = await supabase.rpc('create_group', { group_name: value })
        if (error) throw error
        nav(`/g/${(data as Group).id}`)
      } else {
        const { data, error } = await supabase.rpc('join_group', { code: value })
        if (error) throw new Error('코드를 다시 확인해 주세요')
        nav(`/g/${data}`)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '입장하지 못했어요. 다시 시도해 주세요')
      setBusy(false)
    }
  }

  const nickOk = nickname.trim().length > 0

  return (
    <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col px-4 pt-10 pb-8">
      <img src={asset('logo/logo-wordmark.svg')} alt="Wrapsody" className="h-14 w-auto self-start" />
      <p className="mt-3 text-lg leading-snug">
        친구들과 매일 하나씩,
        <br />
        선물 포장 챌린지
      </p>
      <Illustration name="hero-start" className="my-6 w-full max-w-[320px] self-center" />

      <form onSubmit={submit} className="flex flex-col gap-3">
        <label className="flex flex-col gap-1.5">
          <span className="font-semibold">닉네임</span>
          <input
            className="field"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            maxLength={12}
            placeholder="친구들이 알아볼 이름"
            autoComplete="nickname"
          />
        </label>

        {mode === 'idle' ? (
          <div className="mt-2 flex flex-col gap-2">
            <button type="button" className="btn btn-primary" disabled={!nickOk} onClick={() => setMode('create')}>
              그룹 만들기
            </button>
            <button type="button" className="btn btn-ghost" disabled={!nickOk} onClick={() => setMode('join')}>
              초대 코드로 들어가기
            </button>
          </div>
        ) : (
          <>
            <label className="flex flex-col gap-1.5">
              <span className="font-semibold">{mode === 'create' ? '그룹 이름' : '초대 코드 6자리'}</span>
              <input
                className={`field ${mode === 'join' ? 'font-display tracking-[0.3em] uppercase' : ''}`}
                value={value}
                onChange={(e) => setValue(mode === 'join' ? e.target.value.toUpperCase() : e.target.value)}
                maxLength={mode === 'create' ? 20 : 6}
                placeholder={mode === 'create' ? '예: 12월 포장 동아리' : 'ABC123'}
                autoFocus
              />
            </label>
            {error && <p role="alert" className="text-sm font-semibold text-cranberry">{error}</p>}
            <button
              className="btn btn-primary mt-1"
              disabled={busy || !nickOk || (mode === 'create' ? !value.trim() : value.length !== 6)}
            >
              {busy ? '들어가는 중…' : mode === 'create' ? '그룹 만들기' : '들어가기'}
            </button>
            <button type="button" className="text-sm text-ink/70 underline" onClick={() => { setMode('idle'); setValue(''); setError('') }}>
              돌아가기
            </button>
          </>
        )}
      </form>

      {groups.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display text-xl">내 그룹</h2>
          <ul className="mt-2 divide-y divide-mist">
            {groups.map((g) => (
              <li key={g.id}>
                <Link to={`/g/${g.id}`} className="flex justify-between py-3 font-semibold">
                  {g.name}
                  <span className="text-forest">들어가기</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  )
}
