import Image from 'next/image'
import { mediaSrc } from '@/lib/links'
import type { Media as MediaDoc } from '@/payload-types'

type Props = {
  resource: MediaDoc | number | string | null | undefined
  sizes?: string
  /** The main picture at the top of the page: fetched first, ahead of everything further down. */
  priority?: boolean
  className?: string
  fill?: boolean
  /** Use a specific generated size (e.g. 'card') instead of the original. */
  size?: 'thumbnail' | 'card' | 'large' | 'xlarge'
}

export const isMedia = (r: unknown): r is MediaDoc =>
  Boolean(r && typeof r === 'object' && 'url' in (r as Record<string, unknown>))

export function Media({ resource, sizes = '100vw', priority, className, fill = true, size }: Props) {
  if (!isMedia(resource) || !resource.url) return null
  const variant = size ? resource.sizes?.[size] : undefined
  const src = mediaSrc(variant?.url || resource.url)
  const width = variant?.width || resource.width || 1600
  const height = variant?.height || resource.height || 900
  const objectPosition =
    resource.focalX != null && resource.focalY != null ? `${resource.focalX}% ${resource.focalY}%` : undefined
  const isSvg = resource.mimeType === 'image/svg+xml'

  if (fill) {
    return (
      <Image
        src={src}
        alt={resource.alt || ''}
        fill
        sizes={sizes}
        preload={priority}
        fetchPriority={priority ? 'high' : undefined}
        className={className}
        style={{ objectFit: 'cover', objectPosition }}
        unoptimized={isSvg}
      />
    )
  }
  return (
    <Image
      src={src}
      alt={resource.alt || ''}
      width={width}
      height={height}
      sizes={sizes}
      preload={priority}
      fetchPriority={priority ? 'high' : undefined}
      className={className}
      unoptimized={isSvg}
    />
  )
}
