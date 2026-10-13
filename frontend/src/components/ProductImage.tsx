import React, { useState } from 'react'
import { Image as ImageIcon } from 'lucide-react'
import { getProductImageUrl } from '../lib/supabase'

interface Props {
  images?: string[] | null
  alt: string
  style?: React.CSSProperties
  iconSize?: number
}

export const ProductImage: React.FC<Props> = ({ images, alt, style, iconSize = 20 }) => {
  const [hasError, setHasError] = useState(false)
  const firstImage = images && images.length > 0 ? images[0] : null
  const resolvedUrl = firstImage ? getProductImageUrl(firstImage) : null

  if (!resolvedUrl || hasError) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'var(--bg-elevated)',
        color: 'var(--text-muted)',
        ...style,
      }}>
        <ImageIcon size={iconSize} />
      </div>
    )
  }

  return (
    <img
      src={resolvedUrl}
      alt={alt}
      onError={() => setHasError(true)}
      style={{ objectFit: 'cover', ...style }}
    />
  )
}
