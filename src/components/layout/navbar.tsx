'use client'

import Link from 'next/link'
import { useState, Suspense } from 'react'
import { Menu, X, Fish, ChevronDown, Tag, Search, Heart, Zap } from 'lucide-react'
import { CATEGORIES } from '@/types'
import { SearchInput } from '@/components/search/search-input'
import { Input } from '@/components/ui/input'

function SearchFallback({ className = '' }: { className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-marea-muted" />
      <Input
        placeholder="Buscar chollos..."
        className="pl-9 h-9 text-sm rounded-lg border border-marea-border bg-marea-paper text-marea-ink placeholder:text-marea-muted"
      />
    </div>
  )
}

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 w-full border-b border-marea-bone/10 bg-marea-navy/95 backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center gap-4 px-4">
        <button
          className="text-marea-bone/75 transition-colors hover:text-marea-bone lg:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menú"
        >
          {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>

        <Link href="/" className="group flex items-center gap-2.5 no-underline">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-marea-bone transition-colors group-hover:bg-white">
            <Fish className="h-4 w-4 text-marea-navy" />
          </span>
          <span className="font-display text-2xl font-bold tracking-tight text-marea-bone">PesCatch</span>
        </Link>

        <nav className="ml-8 hidden items-center gap-6 lg:flex">
          {CATEGORIES.map((cat) => (
            <div key={cat.id} className="group relative">
              <Link
                href={`/categories/${cat.slug}`}
                className="flex items-center gap-1 py-1 text-[0.925rem] font-medium text-marea-bone/70 transition-colors duration-200 hover:text-marea-bone"
              >
                {cat.name}
                {cat.subcategories.length > 0 && (
                  <ChevronDown className="h-3 w-3 opacity-60 transition-transform group-hover:rotate-180" />
                )}
              </Link>
              {cat.subcategories.length > 0 && (
                <div className="absolute left-0 top-full z-50 hidden pt-2 group-focus-within:block group-hover:block">
                  <div className="min-w-[200px] rounded-xl border border-marea-border bg-marea-paper p-2 shadow-[0_12px_32px_rgba(11,26,48,0.16)]">
                    {cat.subcategories.map((sub) => (
                      <Link
                        key={sub.id}
                        href={`/categories/${cat.slug}/${sub.slug}`}
                        className="block rounded-lg px-3 py-2 text-sm text-marea-ink/80 transition-colors duration-200 hover:bg-marea-action/5 hover:text-marea-action"
                      >
                        {sub.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
          <Link
            href="/blog"
            className="text-[0.925rem] font-medium text-marea-bone/70 transition-colors duration-200 hover:text-marea-bone"
          >
            Blog
          </Link>
          <Link
            href="/top-chollos"
            className="flex items-center gap-1 text-[0.925rem] font-medium text-marea-bone/70 transition-colors duration-200 hover:text-marea-bone"
          >
            <Zap className="h-3.5 w-3.5" />
            Top Chollos
          </Link>
          <Link
            href="/marcas"
            className="flex items-center gap-1 text-[0.925rem] font-medium text-marea-bone/70 transition-colors duration-200 hover:text-marea-bone"
          >
            <Tag className="h-3.5 w-3.5" />
            Marcas
          </Link>
        </nav>

        <div className="flex-1" />

        <div className={`items-center gap-2 ${searchOpen ? 'flex flex-1' : 'hidden md:flex'}`}>
          <Suspense fallback={<SearchFallback />}>
            <SearchInput className="flex-1 max-w-sm" />
          </Suspense>
        </div>

        <button
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-marea-bone/15 bg-marea-bone/5 text-marea-bone/75 transition-colors duration-200 hover:text-marea-bone md:hidden"
          onClick={() => setSearchOpen(!searchOpen)}
          aria-label="Buscar"
        >
          <Search className="h-5 w-5" />
        </button>

        <Link
          href="/favoritos"
          className="hidden h-10 w-10 items-center justify-center rounded-lg border border-marea-bone/15 bg-marea-bone/5 text-marea-bone/75 transition-colors duration-200 hover:border-marea-discount/50 hover:text-marea-bone md:flex"
          aria-label="Favoritos"
        >
          <Heart className="h-5 w-5" />
        </Link>
      </div>

      {menuOpen && (
        <div className="border-t border-marea-bone/10 bg-marea-navy lg:hidden">
          <div className="px-4 py-4">
            <Suspense fallback={<SearchFallback className="mb-4" />}>
              <SearchInput className="mb-4" />
            </Suspense>
            <nav className="flex flex-col gap-1">
              {[
                { href: '/', label: 'Inicio' },
                ...CATEGORIES.map(cat => ({
                  href: `/categories/${cat.slug}`,
                  label: cat.name,
                  subs: cat.subcategories.map(s => ({ href: `/categories/${cat.slug}/${s.slug}`, label: s.name })),
                })),
                { href: '/blog', label: 'Blog' },
                { href: '/top-chollos', label: 'Top Chollos' },
                { href: '/chollos-hoy', label: 'Chollos de Hoy' },
                { href: '/marcas', label: 'Marcas' },
                { href: '/favoritos', label: 'Favoritos' },
                { href: '/search', label: 'Buscar' },
              ].map((item, i) => (
                <div key={i}>
                  <Link
                    href={item.href}
                    className="block rounded-xl px-3 py-2.5 text-sm font-medium text-marea-bone/80 transition-colors duration-200 hover:bg-marea-bone/5 hover:text-marea-bone"
                    onClick={() => setMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                  {'subs' in item && item.subs && (
                    <div className="ml-5 flex flex-col border-l border-marea-bone/15 pl-3">
                      {item.subs.map((sub) => (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          className="block rounded-lg px-3 py-2 text-sm text-marea-bone/55 transition-colors duration-200 hover:text-marea-bone"
                          onClick={() => setMenuOpen(false)}
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>
          </div>
        </div>
      )}
    </header>
  )
}
