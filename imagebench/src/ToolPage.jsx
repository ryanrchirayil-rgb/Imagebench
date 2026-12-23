import { useEffect, useRef, useState } from 'react'
import { useParams, Navigate } from 'react-router-dom'
import { TOOLS, EXT, kb, gcd, run } from './tools'

const guides = {
  compress: ['Make image files smaller', 'Use the quality slider to balance file size and visual detail. A lower quality setting usually creates a smaller file. If you have a target size, enter it in KB and Imagebench will try to get close while keeping the original dimensions.', 'Tip: JPG and WebP are usually better choices than PNG when your goal is a smaller photographic image.'],
  resize: ['Change an image’s dimensions', 'Set a new width and height in pixels, or use one of the percentage shortcuts. Keep proportions enabled to prevent the image from looking stretched.', 'Tip: Choose dimensions based on where the image will be used, such as a website, presentation or social post.'],
  png2jpg: ['Convert PNG images to JPG', 'JPG is widely supported and often produces smaller files for photographs. Because JPG does not support transparency, transparent areas in your PNG are filled with white.', 'Tip: Keep the original PNG if you need transparent backgrounds or pixel-perfect edges.'],
  jpg2png: ['Convert JPG images to PNG', 'PNG is a lossless image format that can be useful for graphics, screenshots and images that need crisp edges. Converting a JPG to PNG does not restore detail already lost during JPG compression.', 'Tip: PNG files are often larger than JPG files, especially for photographs.'],
  crop: ['Keep only the part of an image you need', 'Drag across the image to select a crop area. You can also enter the crop position and dimensions manually. The output contains only the selected area.', 'Tip: Start with a larger selection and adjust it until the subject is framed the way you want.'],
  webp: ['Convert images to WebP', 'WebP is a modern image format supported by current browsers. It can provide smaller files than traditional formats while maintaining good visual quality.', 'Tip: Keep a copy of your original image in case you need a different format later.'],
  dims: ['Check image dimensions and file details', 'View the image width, height, aspect ratio, megapixels, file size and file type. These details can help you decide whether an image needs resizing or conversion.', 'Tip: Aspect ratio describes the relationship between an image’s width and height, such as 16:9 or 1:1.'],
}

export default function ToolPage() {
  const { slug } = useParams()
  const tool = TOOLS.find((t) => t.slug === slug)
  if (!tool) return <Navigate to="/" replace />
  return <Tool key={tool.id} tool={tool} />
}

function Tool({ tool }) {
  const [file, setFile] = useState(null)
  const [img, setImg] = useState(null)
  const [url, setUrl] = useState(null)
  const [res, setRes] = useState(null)
  const [err, setErr] = useState('')
  const [notice, setNotice] = useState('')
  const [over, setOver] = useState(false)
  const [o, setO] = useState({ q: 80, tk: '', fm: 'image/jpeg', w: 0, h: 0, lock: true, x: 0, y: 0, cw: 0, ch: 0 })
  const imgRef = useRef(null)
  const inputRef = useRef(null)
  const drag = useRef(null)
  const objectUrls = useRef(new Set())
  const revokeUrl = (value) => { if (value) { URL.revokeObjectURL(value); objectUrls.current.delete(value) } }
  const set = (p) => setO((s) => ({ ...s, ...p }))

  useEffect(() => () => { objectUrls.current.forEach((value) => URL.revokeObjectURL(value)); objectUrls.current.clear() }, [])
  const has = (k) => tool.ui.includes(k)


  function load(f) {
    if (!f) return
    setNotice('')
    setErr('')
    if (!f.type.startsWith('image/')) { setErr('Choose a supported image file.'); return }
    if (f.size > 25 * 1024 * 1024) { setErr('This image is larger than 25 MB. Try a smaller file.'); return }
    const u = URL.createObjectURL(f)
    objectUrls.current.add(u)
    const i = new Image()
    i.onload = () => {
      if (!i.naturalWidth || !i.naturalHeight || i.naturalWidth * i.naturalHeight > 100e6) {
        revokeUrl(u)
        setErr('This image is too large to process reliably in a browser. Try an image under 100 megapixels.')
        return
      }
      setUrl((old) => { if (old) revokeUrl(old); return u })
      setRes((old) => { if (old?.url) revokeUrl(old.url); return null })
      setFile(f); setImg(i); setErr('')
      const same = EXT[f.type] ? f.type : 'image/jpeg'
      set({ w: i.naturalWidth, h: i.naturalHeight, x: 0, y: 0, cw: i.naturalWidth, ch: i.naturalHeight,
        fm: tool.id === 'compress' && same === 'image/png' ? 'image/webp' : same })
    }
    i.onerror = () => { revokeUrl(u); setErr('The browser could not read this image. Try a different file format.') }
    i.src = u
  }


  const ratio = img ? img.naturalWidth / img.naturalHeight : 1
  const onW = (v) => set(o.lock && v ? { w: v, h: Math.round(v / ratio) } : { w: v })
  const onH = (v) => set(o.lock && v ? { h: v, w: Math.round(v * ratio) } : { h: v })
  const pct = (p) => set({ w: Math.round(img.naturalWidth * p), h: Math.round(img.naturalHeight * p) })

  async function go() {
    setErr('')
    try {
      const r = await run(img, file, tool, o)
      setErr(r.err || '')
      if (r.url) objectUrls.current.add(r.url)
      setRes((old) => { if (old?.url) revokeUrl(old.url); return r.blob ? r : null })
    } catch { setErr('The image could not be processed. Try a smaller image or a different output format.') }
  }

  // drag-to-crop
  const pt = (e) => {
    const r = imgRef.current.getBoundingClientRect()
    const k = img.naturalWidth / r.width
    return {
      x: Math.min(Math.max((e.clientX - r.left) * k, 0), img.naturalWidth),
      y: Math.min(Math.max((e.clientY - r.top) * k, 0), img.naturalHeight),
    }
  }
  const down = (e) => { if (tool.id !== 'crop' || !img) return; drag.current = pt(e); e.currentTarget.setPointerCapture(e.pointerId) }
  const move = (e) => {
    if (!drag.current) return
    const a = drag.current, p = pt(e)
    set({ x: Math.round(Math.min(a.x, p.x)), y: Math.round(Math.min(a.y, p.y)), cw: Math.round(Math.abs(p.x - a.x)), ch: Math.round(Math.abs(p.y - a.y)) })
  }
  const up = () => { drag.current = null }
  const k = img && imgRef.current ? imgRef.current.clientWidth / img.naturalWidth : 0

  const num = (label, key, onChange) => (
    <label>{label} <input type="number" min="0" value={o[key]} onChange={(e) => (onChange ? onChange(+e.target.value) : set({ [key]: +e.target.value }))} /></label>
  )

  const guide = guides[tool.id]

  return (
    <section className="tool-page">
      <span className="eyebrow">IMAGE TOOLKIT</span>
      <h1>{tool.name}</h1>
      <p className="sub">{tool.blurb}. Select an image to use the controls below. Image processing takes place in your browser; your selected image is not uploaded to an Imagebench server.</p>
      {err && !img && <p className="err" role="alert">{err}</p>}

      {!img ? (
        <div
          className={'drop' + (over ? ' over' : '')}
          tabIndex={0} role="button" aria-label="Choose an image"
          onClick={() => inputRef.current.click()}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), inputRef.current.click())}
          onDragOver={(e) => { e.preventDefault(); setOver(true) }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); load(e.dataTransfer.files[0]) }}
        >
          <b>Drop an image here</b> or tap to choose one
          <input ref={inputRef} type="file" accept="image/*" hidden onChange={(e) => { load(e.target.files[0]); e.target.value = '' }} />
        </div>
      ) : (
        <div className="grid">
          <div>
            <h2>Original</h2>
            <div className="stage" onPointerDown={down} onPointerMove={move} onPointerUp={up}>
              <img ref={imgRef} src={url} alt="Your image" onLoad={() => set({})} draggable={false} />
              {tool.id === 'crop' && k > 0 && (
                <div className="sel" style={{ left: o.x * k, top: o.y * k, width: o.cw * k, height: o.ch * k }} />
              )}
            </div>
            <p><button className="btn alt" onClick={() => { setImg(null); setFile(null); setRes((old) => { if (old?.url) revokeUrl(old.url); return null }); setErr(''); setNotice('Choose another image to begin a new session.'); if (url) revokeUrl(url); setUrl(null) }}>Choose another image</button></p>
          </div>

          <div>
            {tool.info ? (
              <>
                <h2>Image details</h2>
                <dl>
                  <dt>File name</dt><dd>{file.name}</dd>
                  <dt>Dimensions</dt><dd>{img.naturalWidth} × {img.naturalHeight} px</dd>
                  <dt>Aspect ratio</dt><dd>{img.naturalWidth / gcd(img.naturalWidth, img.naturalHeight)}:{img.naturalHeight / gcd(img.naturalWidth, img.naturalHeight)}</dd>
                  <dt>Megapixels</dt><dd>{((img.naturalWidth * img.naturalHeight) / 1e6).toFixed(2)} MP</dd>
                  <dt>File size</dt><dd>{kb(file.size)}</dd>
                  <dt>Type</dt><dd>{file.type || 'unknown'}</dd>
                </dl>
              </>
            ) : (
              <>
                <h2>Settings</h2>
                <div className="opts">
                  {has('size') && (<>
                    <div className="row">{num('Width', 'w', onW)}{num('Height', 'h', onH)}</div>
                    <label><input type="checkbox" checked={o.lock} onChange={(e) => set({ lock: e.target.checked })} /> Keep proportions</label>
                    <div className="row">{[50, 25, 200].map((p) => <button key={p} className="btn alt" onClick={() => pct(p / 100)}>{p}%</button>)}</div>
                  </>)}
                  {has('crop') && (<>
                    <p className="hint">Drag on the image to choose an area, or type the numbers.</p>
                    <div className="row">{num('X', 'x')}{num('Y', 'y')}</div>
                    <div className="row">{num('Width', 'cw')}{num('Height', 'ch')}</div>
                  </>)}
                  {has('q') && (
                    <label>Quality <input type="range" min="5" max="100" value={o.q} onChange={(e) => set({ q: +e.target.value })} /> {o.q}%</label>
                  )}
                  {has('target') && (
                    <label>Target size (KB, optional) <input type="number" min="5" placeholder="e.g. 100" value={o.tk} onChange={(e) => set({ tk: e.target.value })} /></label>
                  )}
                  {has('fmt') && (
                    <label>Format
                      <select value={o.fm} onChange={(e) => set({ fm: e.target.value })}>
                        <option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option>
                      </select>
                    </label>
                  )}
                  {tool.id === 'png2jpg' && <p className="hint">Transparent areas become white.</p>}
                  {tool.id === 'jpg2png' && <p className="hint">Lossless PNG output. File size will usually grow.</p>}
                </div>
                <p><button className="btn" onClick={go}>Process image</button></p>
                {err && <p className="err" role="alert">{err}</p>}
              </>
            )}
          </div>
        </div>
      )}

      {notice && <p className="hint" role="status">{notice}</p>}

      {res && (
        <div className="result">
          <h2>Result</h2>
          <div className="stat">
            {kb(file.size)} → {kb(res.blob.size)} · {res.w} × {res.h} px
            {res.blob.size < file.size && <span className="good"> ({Math.round((1 - res.blob.size / file.size) * 100)}% smaller)</span>}
          </div>
          <div className="stage"><img src={res.url} alt="Processed result" /></div>
          <p><a className="btn" href={res.url} download={res.name}>Download</a></p>
        </div>
      )}

      <article className="about">
        <h2>{guide[0]}</h2>
        <p>{guide[1]}</p>
        <p>{guide[2]}</p>
        <p>For a more detailed explanation, browse the <a href="/guides">Imagebench image guides</a>. Keep a copy of your original image until you have checked the exported result.</p>
      </article>
    </section>
  )
}
