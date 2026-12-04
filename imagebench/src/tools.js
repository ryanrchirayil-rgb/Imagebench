export const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }

// ui: which controls a tool shows. fixed: output format forced by the tool.
export const TOOLS = [
  { id: 'compress', slug: 'compress-image', name: 'Image Compressor', blurb: 'Reduce image file size', ui: ['q', 'target', 'fmt'] },
  { id: 'resize', slug: 'resize-image', name: 'Image Resizer', blurb: 'Change image dimensions', ui: ['size', 'q', 'fmt'] },
  { id: 'png2jpg', slug: 'png-to-jpg', name: 'PNG to JPG', blurb: 'Convert PNG images to JPG', ui: ['q'], fixed: 'image/jpeg' },
  { id: 'jpg2png', slug: 'jpg-to-png', name: 'JPG to PNG', blurb: 'Convert JPG images to PNG', ui: [], fixed: 'image/png' },
  { id: 'crop', slug: 'crop-image', name: 'Image Cropper', blurb: 'Crop images to any area', ui: ['crop', 'q', 'fmt'] },
  { id: 'webp', slug: 'image-to-webp', name: 'Image to WebP', blurb: 'Convert images to WebP', ui: ['q'], fixed: 'image/webp' },
  { id: 'dims', slug: 'image-dimensions', name: 'Image Dimension Checker', blurb: 'See image width, height and ratio', ui: [], info: true },
]

export const kb = (n) => (n > 1048576 ? (n / 1048576).toFixed(2) + ' MB' : Math.round(n / 1024) + ' KB')
export const gcd = (a, b) => (b ? gcd(b, a % b) : a)
const toBlob = (c, t, q) => new Promise((r) => c.toBlob(r, t, q))

export async function run(img, file, tool, o) {
  const W = img.naturalWidth, H = img.naturalHeight
  const type = tool.fixed || o.fm
  let sx = 0, sy = 0, sw = W, sh = H, dw = W, dh = H

  if (tool.id === 'resize') {
    dw = Math.round(o.w); dh = Math.round(o.h)
    if (!(dw > 0 && dh > 0)) return { err: 'Enter a width and height above 0.' }
    if (dw * dh > 100e6) return { err: 'That size is too large for a browser. Try under 100 megapixels.' }
  }
  if (tool.id === 'crop') {
    sx = Math.round(o.x); sy = Math.round(o.y); sw = Math.round(o.cw); sh = Math.round(o.ch)
    if (!(sw > 0 && sh > 0) || sx < 0 || sy < 0 || sx + sw > W || sy + sh > H)
      return { err: `Pick an area inside the image (${W} × ${H} px).` }
    dw = sw; dh = sh
  }

  const c = document.createElement('canvas')
  c.width = dw; c.height = dh
  const ctx = c.getContext('2d')
  if (type === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, dw, dh) }
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, dw, dh)

  const q = o.q / 100
  const target = tool.id === 'compress' && o.tk ? Number(o.tk) * 1024 : 0
  let blob, err = ''

  if (target && type !== 'image/png') {
    let lo = 0.03, hi = 0.98
    blob = await toBlob(c, type, lo)
    if (blob.size > target) err = 'Could not reach that size at full dimensions – this is the smallest result. Try the resizer too.'
    else for (let i = 0; i < 8; i++) {
      const mid = (lo + hi) / 2
      const b = await toBlob(c, type, mid)
      if (b.size <= target) { blob = b; lo = mid } else hi = mid
    }
  } else blob = await toBlob(c, type, q)

  if (!blob) return { err: 'Could not create the image.' }
  if (blob.type !== type) err = 'Your browser can’t save this format, so it used ' + blob.type + ' instead.'

  const base = file.name.replace(/\.[^.]+$/, '')
  return { blob, url: URL.createObjectURL(blob), w: dw, h: dh, name: `${base}-${tool.id}.${EXT[blob.type] || 'img'}`, err }
}
