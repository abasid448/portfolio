/** The Cloudinary account that hosts the portrait. Transformations are applied per request. */
const CLOUDINARY_UPLOAD_BASE = 'https://res.cloudinary.com/f9elij5b/image/upload'

export const CLOUDINARY_ORIGIN = 'https://res.cloudinary.com'

/** A width-limited, automatically formatted (AVIF/WebP/JPEG) and compressed image URL. */
export function cloudinaryUrl(id: string, width: number): string {
  return `${CLOUDINARY_UPLOAD_BASE}/f_auto,q_auto,w_${width}/${id}`
}

export function cloudinarySrcset(id: string, widths: readonly number[]): string {
  return widths.map((w) => `${cloudinaryUrl(id, w)} ${w}w`).join(', ')
}
