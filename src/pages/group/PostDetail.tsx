import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ReactionBar } from '../../components/ReactionBar'
import { Avatar, Icon } from '../../components/ui'
import { POST_SELECT, supabase, withUrls, type Post } from '../../lib/supabase'
import { formatDate, themeFor } from '../../lib/themes'
import { useGroup } from './GroupLayout'

export default function PostDetail() {
  const { me } = useGroup()
  const { postId } = useParams()
  const nav = useNavigate()
  const [post, setPost] = useState<Post | null | undefined>(undefined)

  useEffect(() => {
    supabase.from('posts').select(POST_SELECT).eq('id', postId!).maybeSingle()
      .then(async ({ data }) => setPost(data ? (await withUrls([data as Post]))[0] : null))
  }, [postId])

  async function remove() {
    if (!post || !confirm('이 포장을 삭제할까요?')) return
    const { error } = await supabase.from('posts').delete().eq('id', post.id)
    if (error) return alert('삭제하지 못했어요. 다시 시도해 주세요')
    await supabase.storage.from('wraps').remove([post.image_path])
    nav('../..', { relative: 'path', replace: true })
  }

  const back = (
    <Link to="../.." relative="path" className="-ml-2 grid h-10 w-10 place-items-center rounded-full" aria-label="피드로 돌아가기">
      <Icon name="icon-back" />
    </Link>
  )

  if (post === undefined) return <div className="pt-4">{back}</div>
  if (post === null) return <div className="pt-4">{back}<p className="mt-8 text-center">삭제되었거나 볼 수 없는 포장이에요.</p></div>

  const theme = themeFor(post.theme_date)
  return (
    <article className="pt-4">
      <div className="flex items-center justify-between">
        {back}
        {post.user_id === me && (
          <button onClick={remove} className="flex items-center gap-1 rounded-full px-3 py-2 text-sm text-ink/70 hover:text-cranberry">
            <Icon name="icon-trash" size={18} />삭제
          </button>
        )}
      </div>
      <img src={post.url ?? undefined} alt={post.caption || '포장 사진'} className="mt-2 aspect-[4/5] w-full rounded-2xl bg-mist object-cover" />
      <div className="mt-4 flex items-center gap-3">
        <Avatar userId={post.user_id} size={44} />
        <div>
          <p className="font-bold">{post.profiles?.nickname}</p>
          <p className="text-sm text-ink/60">{formatDate(post.theme_date)}</p>
        </div>
        <span className="ml-auto rounded-full bg-forest/10 px-3 py-1 text-sm font-semibold text-forest">#{theme.title}</span>
      </div>
      {post.caption && <p className="mt-4 text-lg leading-relaxed">{post.caption}</p>}
      <div className="mt-6">
        <ReactionBar post={post} me={me} big />
      </div>
    </article>
  )
}
