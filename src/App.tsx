import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { BottomTabs } from './components/BottomTabs'
import Home from './pages/Home'
import Me from './pages/Me'
import NewPost from './pages/NewPost'
import PostDetail from './pages/PostDetail'

function Layout() {
  return (
    <div className="mx-auto max-w-[480px] px-4 pb-28">
      <Outlet />
      <BottomTabs />
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="new" element={<NewPost />} />
        <Route path="p/:id" element={<PostDetail />} />
        <Route path="me" element={<Me />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
