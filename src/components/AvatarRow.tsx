import { Avatar } from './ui'

export function AvatarRow({ people }: { people: { id: string; nickname: string }[] }) {
  if (!people.length) return <p className="text-sm text-ink/60">오늘 첫 번째로 올려 보세요.</p>
  return (
    <div>
      <p className="text-sm text-ink/70">오늘 {people.length}명이 포장했어요</p>
      <ul className="mt-1 flex gap-3 overflow-x-auto px-1 pt-1.5 pb-1">
        {people.map((p) => (
          <li key={p.id} className="flex w-14 flex-none flex-col items-center gap-1">
            <Avatar userId={p.id} size={48} className="ring-2 ring-forest ring-offset-2 ring-offset-cream" />
            <span className="w-full truncate text-center text-xs">{p.nickname}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
