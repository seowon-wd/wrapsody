import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar, Illustration } from '../../components/ui'
import { myNickname, POST_SELECT, supabase, withUrls, type Post } from '../../lib/supabase'
import { useGroup } from './GroupLayout'

export default function Me() {
  const { group, me } = useGroup()
  const [nickname, setNickname] = useState('')
  const [posts, setPosts] = useState<Post[] | null>(null)

  useEffect(() => {
    myNickname().then(setNickname)
    supabase.from('posts').select(POST_SELECT).eq('group_id', group.id).eq('user_id', me)
      .order('created_at', { ascending: false })
      .then(async ({ data }) => setPosts(await withUrls((data ?? []) as Post[])))
  }, [group.id, me])

  const days = new Set(posts?.map((p) => p.theme_date)).size

  return (
    <div className="pt-6">
      <div className="flex items-center gap-4">
        <Avatar userId={me} size={64} />
        <div>
          <h1 className="font-display text-2xl">{nickname}</h1>
          <p className="text-ink/70">
            참여한 날 <strong className="font-display text-xl text-cranberry">{days}</strong>일
          </p>
        </div>
      </div>

      {posts?.length === 0 ? (
        <div className="mt-12 flex flex-col items-center text-center">
          <Illustration name="empty-me" className="w-48" />
          <p className="mt-4">아직 올린 포장이 없어요.</p>
          <Link to="../new" relative="path" className="btn btn-primary mt-4">첫 포장 올리기</Link>
        </div>
      ) : (
        <ul className="mt-6 grid grid-cols-3 gap-1.5">
          {posts?.map((p) => (
            <li key={p.id}>
              <Link to={`../p/${p.id}`} relative="path" className="block overflow-hidden rounded-lg bg-mist">
                <img src={p.url ?? undefined} alt={p.caption || '내 포장'} loading="lazy" className="aspect-[4/5] w-full object-cover" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
