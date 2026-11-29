'use client'

import { useEffect, useRef, useState } from 'react'

export function UploadConsent({ onAgree, onCancel }: { onAgree: () => void; onCancel: () => void }) {
  const [checked, setChecked] = useState(false)
  const dialogRef = useRef<HTMLElement>(null)
  const cancelRef = useRef(onCancel)
  cancelRef.current = onCancel
  const downOnBackdrop = useRef(false)

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialogRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { cancelRef.current(); return }
      if (e.key !== 'Tab') return
      const dialog = dialogRef.current
      if (!dialog) return
      const items = Array.from(dialog.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')).filter(el => !el.hasAttribute('disabled'))
      if (!items.length) { e.preventDefault(); return }
      const first = items[0], last = items[items.length - 1], active = document.activeElement
      if (!dialog.contains(active) || active === dialog) { e.preventDefault(); (e.shiftKey ? last : first).focus() }
      else if (e.shiftKey && active === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      opener?.focus?.()
    }
  }, [])

  return (
    <div className="consent-backdrop" onDragOver={e => e.preventDefault()} onDrop={e => e.preventDefault()} onMouseDown={e => { downOnBackdrop.current = e.target === e.currentTarget }} onClick={e => { if (e.target === e.currentTarget && downOnBackdrop.current) onCancel(); downOnBackdrop.current = false }}>
      <section ref={dialogRef} className="consent-dialog" role="dialog" aria-modal="true" aria-labelledby="consent-title" aria-describedby="consent-terms" tabIndex={-1}>
        <h2 id="consent-title">Before you upload</h2>
        <ol id="consent-terms">
          <li>Your file is read on this computer and its text is extracted.</li>
          <li>The text is split into passages and stored in SCRIBE with your name, email, the file's name and the subject.</li>
          <li>Any signed-in SorSU user may be shown these passages in answers, quizzes and the assistant; SCRIBE counts how often each file is used.</li>
          <li><strong>The original file is never kept — not on our servers and not on this computer. It is discarded right after reading.</strong></li>
          <li>You can remove a file at any time. This deletes its passages from SCRIBE, so students can no longer search or be shown them. Text already saved in a student's chats or study sets stays there.</li>
          <li>You confirm you have the right to share this material and it contains no private student data.</li>
        </ol>
        <label className="consent-check"><input type="checkbox" checked={checked} onChange={e => setChecked(e.target.checked)} /> I have read and agree to these terms</label>
        <div className="consent-actions">
          <button type="button" className="outline-button" onClick={onCancel}>Cancel</button>
          <button type="button" className="primary-button" disabled={!checked} onClick={onAgree}>I agree</button>
        </div>
      </section>
    </div>
  )
}
