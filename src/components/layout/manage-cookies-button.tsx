'use client'

export function ManageCookiesButton() {
  return (
    <button
      onClick={() => {
        localStorage.removeItem('cookie_consent')
        localStorage.removeItem('cookie_consent_date')
        window.location.reload()
      }}
      className="text-left text-sm text-marea-bone/60 transition-colors duration-200 hover:text-marea-bone"
    >
      Gestionar cookies
    </button>
  )
}
