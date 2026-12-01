import type { CSSProperties, ImgHTMLAttributes } from 'react'
import { photoBars } from '../../data/stock'

type Props = ImgHTMLAttributes<HTMLImageElement> & { src: string; framed?: boolean; frameClassName?: string }

/** Foto do estoque com as bordas brancas laterais cortadas; o pai precisa de position + overflow hidden. */
export function Photo({ src, className = '', style, framed, frameClassName = '', ...rest }: Props) {
  const img = (
    <img
      src={src}
      className={`ph ${className}`}
      style={{ '--bar': photoBars[src] ?? 0, ...style } as CSSProperties}
      draggable={false}
      {...rest}
    />
  )
  return framed ? <span className={`ph-frame ${frameClassName}`}>{img}</span> : img
}
