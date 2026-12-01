import { useEffect, useState } from 'react'
import { Navigate, Outlet, useOutletContext, useParams } from 'react-router-dom'
import { BottomTabs } from '../../components/BottomTabs'
import { myId, supabase, type Group } from '../../lib/supabase'

type Ctx = { group: Group; me: string }
export const useGroup = () => useOutletContext<Ctx>()

/** 멤버인지 확인하고(RLS상 멤버만 그룹이 보임) 하단 탭을 붙인다 */
export default function GroupLayout() {
  const { groupId } = useParams()
  const [ctx, setCtx] = useState<Ctx | null | undefined>(undefined)

  useEffect(() => {
    ;(async () => {
      const me = await myId()
      if (!me) return setCtx(null)
      const { data } = await supabase.from('groups').select('id, name, invite_code').eq('id', groupId!).maybeSingle()
      setCtx(data ? { group: data, me } : null)
    })()
  }, [groupId])

  if (ctx === null) return <Navigate to="/" replace />
  if (!ctx) return null
  return (
    <div className="mx-auto max-w-[480px] px-4 pb-28">
      <Outlet context={ctx} />
      <BottomTabs />
    </div>
  )
}
