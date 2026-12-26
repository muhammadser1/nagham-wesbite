import { useEffect, useState } from 'react'

function skipLabel() {
  const lang = document.documentElement.lang
  if (lang === 'he') return 'דלג לתוכן'
  if (lang === 'ar') return 'تخطي إلى المحتوى'
  return 'Skip to content'
}

export function SkipLink({ href = '#main', label }: { href?: string; label?: string }) {
  const [text, setText] = useState(label ?? 'Skip to content')

  useEffect(() => {
    if (label) {
      setText(label)
      return
    }
    const sync = () => setText(skipLabel())
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] })
    return () => observer.disconnect()
  }, [label])

  return (
    <a className="skip-link" href={href}>
      {text}
    </a>
  )
}
