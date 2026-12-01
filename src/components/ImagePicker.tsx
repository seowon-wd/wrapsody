import { Icon } from './ui'

/** 카메라/앨범 두 갈래 선택. 미리보기가 있으면 그 사진을 크게 보여줌 */
export function ImagePicker({ preview, onPick }: { preview: string | null; onPick: (f: File) => void }) {
  const input = (capture: boolean, label: string, icon: string) => (
    <label className="btn btn-ghost flex-1 cursor-pointer focus-within:outline-3 focus-within:outline-forest">
      <Icon name={icon} size={20} />
      {label}
      <input
        type="file"
        accept="image/*"
        {...(capture ? { capture: 'environment' as const } : {})}
        className="sr-only"
        onChange={(e) => e.target.files?.[0] && onPick(e.target.files[0])}
      />
    </label>
  )
  return (
    <div>
      <div className="grid aspect-[4/5] w-full place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-kraft bg-white">
        {preview ? (
          <img src={preview} alt="선택한 사진 미리보기" className="h-full w-full object-cover" />
        ) : (
          <p className="px-6 text-center text-ink/60">포장한 선물을 찍거나 앨범에서 골라 주세요</p>
        )}
      </div>
      <div className="mt-3 flex gap-2">
        {input(true, '카메라', 'icon-camera')}
        {input(false, '앨범', 'icon-gallery')}
      </div>
    </div>
  )
}
