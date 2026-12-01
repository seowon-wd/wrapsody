import { NavLink } from 'react-router-dom'
import { Icon } from './ui'

const tab = ({ isActive }: { isActive: boolean }) =>
  `flex flex-1 flex-col items-center gap-0.5 py-2 text-xs font-semibold ${isActive ? 'text-cranberry' : 'text-ink/60'}`

export function BottomTabs() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-mist bg-cream/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <div className="mx-auto flex max-w-[480px] items-end">
        <NavLink to="/" end className={tab}>
          <Icon name="icon-home" />홈
        </NavLink>
        <NavLink to="/new" className="flex flex-1 flex-col items-center gap-0.5 pb-2 text-xs font-semibold text-cranberry">
          <span className="-mt-5 grid h-14 w-14 place-items-center rounded-full bg-cranberry text-cream shadow-[0_4px_0_#8f0b21]">
            <Icon name="icon-upload" size={28} />
          </span>
          포장 올리기
        </NavLink>
        <NavLink to="/me" className={tab}>
          <Icon name="icon-me" />내 기록
        </NavLink>
      </div>
    </nav>
  )
}
