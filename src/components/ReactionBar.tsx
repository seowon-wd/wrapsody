import { useState } from 'react'
import { EMOJIS, supabase, type Emoji, type Post } from '../lib/supabase'
import { Icon } from './ui'

/** 이모지 4종 토글, 낙관적 업데이트 후 실패하면 되돌림 */
export function ReactionBar({ post, me, big = false }: { post: Post; me: string; big?: boolean }) {
  const [list, setList] = useState(post.reactions)
  const [popped, setPopped] = useState<Emoji | null>(null)

  async function toggle(emoji: Emoji) {
    const mine = list.some((r) => r.emoji === emoji && r.user_id === me)
    const prev = list
    setList(mine ? list.filter((r) => !(r.emoji === emoji && r.user_id === me)) : [...list, { emoji, user_id: me }])
    if (!mine) setPopped(emoji)
    const q = supabase.from('reactions')
    const { error } = mine
      ? await q.delete().match({ post_id: post.id, user_id: me, emoji })
      : await q.insert({ post_id: post.id, user_id: me, emoji })
    if (error) setList(prev)
  }

  return (
    <div className={`flex ${big ? 'justify-between gap-2' : 'gap-1'}`}>
      {EMOJIS.map(({ key, label }) => {
        const count = list.filter((r) => r.emoji === key).length
        const on = list.some((r) => r.emoji === key && r.user_id === me)
        return (
          <button
            key={key}
            type="button"
            aria-pressed={on}
            aria-label={`${label} ${count}개`}
            onClick={() => toggle(key)}
            className={`flex items-center gap-1 rounded-full transition-colors ${
              big ? 'flex-1 flex-col gap-1 rounded-2xl py-3' : 'px-2.5 py-1.5'
            } ${on ? 'bg-cranberry/10 text-cranberry' : 'text-ink/70 hover:bg-mist'}`}
          >
            <Icon
              name={`react-${key}`}
              size={big ? 32 : 22}
              className={popped === key && on ? 'pop' : ''}
            />
            <span className={`tabular-nums font-semibold ${big ? 'text-sm' : 'text-sm'}`}>
              {big ? `${label} ${count}` : count || ''}
            </span>
          </button>
        )
      })}
    </div>
  )
}
