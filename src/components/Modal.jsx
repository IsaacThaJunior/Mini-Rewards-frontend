import { useEffect } from 'react'

export default function Modal({ open, onClose, title, children, width = 'w-[460px]' }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    if (open) document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${width} max-w-[95vw]`}>
        {title && (
          <h2 className="font-display text-2xl mb-6">{title}</h2>
        )}
        {children}
      </div>
    </div>
  )
}
