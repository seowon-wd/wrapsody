import { Navigate, Route, Routes } from 'react-router-dom'
import { configured } from './lib/supabase'
import Start from './pages/Start'
import Join from './pages/Join'
import GroupLayout from './pages/group/GroupLayout'
import Feed from './pages/group/Feed'
import NewPost from './pages/group/NewPost'
import PostDetail from './pages/group/PostDetail'
import Me from './pages/group/Me'

export default function App() {
  if (!configured)
    return (
      <main className="mx-auto max-w-md p-6">
        <h1 className="font-display text-2xl">Supabase 설정이 필요해요</h1>
        <p className="mt-2 leading-relaxed">
          <code>.env.local</code>에 <code>VITE_SUPABASE_URL</code>과 <code>VITE_SUPABASE_ANON_KEY</code>를 넣고 다시 실행해 주세요.
        </p>
      </main>
    )
  return (
    <Routes>
      <Route path="/" element={<Start />} />
      <Route path="/join/:code" element={<Join />} />
      <Route path="/g/:groupId" element={<GroupLayout />}>
        <Route index element={<Feed />} />
        <Route path="new" element={<NewPost />} />
        <Route path="p/:postId" element={<PostDetail />} />
        <Route path="me" element={<Me />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
