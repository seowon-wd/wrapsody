import { Fragment, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AvatarRow } from '../../components/AvatarRow'
import { PostCard } from '../../components/PostCard'
import { ThemeCard } from '../../components/ThemeCard'
import { Icon, Illustration, StaffDivider } from '../../components/ui'
import { inviteLink, POST_SELECT, supabase, withUrls, type Post } from '../../lib/supabase'
import { formatDate, getTodayTheme, seoulToday, themeFor } from '../../lib/themes'
import { useGroup } from './GroupLayout'

export default function Feed() {
  const { group, me } = useGroup()
  const [posts, setPosts] = useState<Post[] | null>(null)
  const [copied, setCopied] = useState(false)
  const today = seoulToday()
  const theme = getTodayTheme()

  useEffect(() => {
    // shortcut: 최근 100개만 가져옴, 그룹이 커지면 무한 스크롤로
    supabase
      .from('posts')
      .select(POST_SELECT)
      .eq('group_id', group.id)
      .order('created_at', { ascending: false })
      .limit(100)
      .then(async ({ data }) => setPosts(await withUrls((data ?? []) as Post[])))
  }, [group.id])

  async function invite() {
    const link = inviteLink(group.invite_code)
    if (navigator.share) {
      try {
        return await navigator.share({ title: `${group.name} · Wrapsody`, text: '같이 선물 포장 챌린지 해요', url: link })
      } catch { /* 공유 취소 시 복사로 넘어감 */ }
    }
    await navigator.clipboard.writeText(link)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const todayPeople = [...new Map((posts ?? []).filter((p) => p.theme_date === today).map((p) => [p.user_id, { id: p.user_id, nickname: p.profiles?.nickname ?? '' }])).values()]

  return (
    <>
      <header className="flex items-center justify-between gap-3 pt-5 pb-4">
        <h1 className="min-w-0 truncate font-display text-2xl">{group.name}</h1>
        <button onClick={invite} className="flex flex-none items-center gap-1.5 rounded-full bg-forest px-3.5 py-2 text-sm font-semibold text-cream">
          <Icon name="icon-invite" size={18} />
          {copied ? '링크를 복사했어요' : `초대 ${group.invite_code}`}
        </button>
      </header>

      <ThemeCard {...theme} />
      <div className="mt-5">
        <AvatarRow people={todayPeople} />
      </div>

      {posts === null ? (
        <p className="mt-10 text-center text-ink/60">불러오는 중…</p>
      ) : posts.length === 0 ? (
        <div className="mt-10 flex flex-col items-center text-center">
          <Illustration name="empty-feed" className="w-48" />
          <p className="mt-4 leading-relaxed">
            아직 아무도 포장하지 않았어요.
            <br />첫 번째 선물을 올려볼까요?
          </p>
          <Link to="new" className="btn btn-primary mt-4">포장 올리기</Link>
        </div>
      ) : (
        <div className="mt-6 flex flex-col gap-8">
          {posts.map((p, i) => (
            <Fragment key={p.id}>
              {p.theme_date !== posts[i - 1]?.theme_date && (
                <StaffDivider label={`${p.theme_date === today ? '오늘' : formatDate(p.theme_date)} · ${themeFor(p.theme_date).title}`} />
              )}
              <PostCard post={p} me={me} />
            </Fragment>
          ))}
        </div>
      )}
    </>
  )
}
