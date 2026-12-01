import { useEffect, useState, type CSSProperties, type ImgHTMLAttributes } from 'react'

export const asset = (path: string) => `${import.meta.env.BASE_URL}assets/${path}`

/** 단색 아이콘: public/assets/icons/{name}.svg 를 currentColor로 칠함 */
export function Icon({ name, size = 24, className = '' }: { name: string; size?: number; className?: string }) {
  const style = { width: size, height: size, '--src': `url(${asset(`icons/${name}.svg`)})` } as CSSProperties
  return <span aria-hidden className={`icon ${className}`} style={style} />
}

export function Illustration({ name, alt = '', className = '' }: { name: string; alt?: string; className?: string }) {
  return <img src={asset(`illustrations/${name}.svg`)} alt={alt} className={className} />
}

/** IndexedDB의 Blob을 화면에 보여주고, 사라질 때 object URL을 해제 */
export function BlobImage({ blob, ...props }: { blob: Blob } & ImgHTMLAttributes<HTMLImageElement>) {
  const [url, setUrl] = useState<string>()
  useEffect(() => {
    const u = URL.createObjectURL(blob)
    setUrl(u)
    return () => URL.revokeObjectURL(u)
  }, [blob])
  return <img src={url} {...props} />
}

/** 리본 곡선 구분선: 날짜를 악보 마디처럼 표시 */
export function StaffDivider({ label }: { label: string }) {
  return (
    <div className="-mb-3 flex items-center gap-3 pt-2 text-forest" role="separator" aria-label={label}>
      <span className="font-display text-lg whitespace-nowrap">{label}</span>
      <svg viewBox="0 0 200 12" preserveAspectRatio="none" className="h-3 flex-1" aria-hidden>
        <path d="M0 6 C25 0 25 12 50 6 S75 0 100 6 125 12 150 6 175 0 200 6" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  )
}
