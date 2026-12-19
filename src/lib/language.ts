export type Language = 'sv' | 'en'

// The curriculum is built once on load. A URL override also works in private
// windows that disallow storage. Study history is keyed by language-neutral IDs.
function language(): Language {
  if (typeof window === 'undefined') return 'sv'
  const requested = new URLSearchParams(window.location.search).get('lang')
  if (requested === 'en' || requested === 'sv') {
    try {
      localStorage.setItem('kotoba-language', requested)
    } catch {
      /* URL still works */
    }
    return requested
  }
  try {
    return localStorage.getItem('kotoba-language') === 'en' ? 'en' : 'sv'
  } catch {
    return 'sv'
  }
}

export const lang = language()
export const t = (swedish: string, english: string) => (lang === 'en' ? english : swedish)

export function changeLanguage(next: Language) {
  const url = new URL(window.location.href)
  try {
    localStorage.setItem('kotoba-language', next)
    url.searchParams.delete('lang')
  } catch {
    url.searchParams.set('lang', next)
  }
  window.location.replace(url.href)
}
