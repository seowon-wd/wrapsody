import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const configured = Boolean(url && key)
// configured=false면 App이 설정 안내만 보여주므로 placeholder 클라이언트는 호출되지 않는다
export const supabase = createClient(url || 'http://localhost', key || 'missing')

export type Emoji = 'gift' | 'love' | 'clap' | 'ribbon'
export const EMOJIS: { key: Emoji; label: string }[] = [
  { key: 'gift', label: '받고 싶다' },
  { key: 'love', label: '예쁘다' },
  { key: 'clap', label: '대단하다' },
  { key: 'ribbon', label: '센스 있다' },
]

export type Group = { id: string; name: string; invite_code: string }
export type Post = {
  id: string
  group_id: string
  user_id: string
  image_path: string
  caption: string | null
  theme_date: string
  created_at: string
  profiles: { nickname: string } | null
  reactions: { emoji: Emoji; user_id: string }[]
  url?: string | null
}

export const POST_SELECT = '*, profiles(nickname), reactions(emoji, user_id)'

export async function myId() {
  const { data } = await supabase.auth.getSession()
  return data.session?.user.id ?? null
}

/** 익명 로그인(필요하면) + 닉네임 저장 */
export async function enter(nickname: string) {
  let uid = await myId()
  if (!uid) {
    const { data, error } = await supabase.auth.signInAnonymously()
    if (error) throw error
    uid = data.user!.id
  }
  const { error } = await supabase.from('profiles').upsert({ id: uid, nickname: nickname.trim() })
  if (error) throw error
  return uid
}

export async function myNickname() {
  const uid = await myId()
  if (!uid) return ''
  const { data } = await supabase.from('profiles').select('nickname').eq('id', uid).maybeSingle()
  return data?.nickname ?? ''
}

/** 비공개 버킷이라 서명 URL을 한 번에 받아 붙인다 */
export async function withUrls(posts: Post[]) {
  if (!posts.length) return posts
  const { data } = await supabase.storage.from('wraps').createSignedUrls(posts.map((p) => p.image_path), 60 * 60)
  const map = new Map(data?.map((d) => [d.path, d.signedUrl]))
  return posts.map((p) => ({ ...p, url: map.get(p.image_path) }))
}

export const inviteLink = (code: string) => `${location.origin}${location.pathname}#/join/${code}`
