import { Link } from 'react-router-dom'
import type { Post } from '../lib/supabase'
import { ReactionBar } from './ReactionBar'
import { Avatar } from './ui'

export function PostCard({ post, me }: { post: Post; me: string }) {
  return (
    <article>
      <Link to={`p/${post.id}`} className="block overflow-hidden rounded-2xl bg-mist">
        <img src={post.url ?? undefined} alt={post.caption || `${post.profiles?.nickname}의 포장`} loading="lazy" className="aspect-[4/5] w-full object-cover" />
      </Link>
      <div className="mt-3 flex items-start gap-2.5">
        <Avatar userId={post.user_id} size={32} />
        <p className="min-w-0 flex-1 pt-1 leading-snug">
          <span className="font-bold">{post.profiles?.nickname}</span>{' '}
          <span className="text-ink/80">{post.caption}</span>
        </p>
      </div>
      <div className="mt-2 -ml-2">
        <ReactionBar post={post} me={me} />
      </div>
    </article>
  )
}
