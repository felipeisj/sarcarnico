'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, Menu, X } from 'lucide-react';
import Image from 'next/image';

export default function Header() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const navigation = [
    { name: 'Inicio', href: '/' },
    { name: 'Catálogo', href: '/catalogo' },
  ];

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-40 glass w-full border-b border-white/5 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 md:h-20">

          {/* Logo Section */}
          <div className="flex items-center">
            <Link href="/" className="group flex items-center space-x-2.5">
              <div className="relative h-9 w-9 md:h-11 md:w-11 shrink-0">
                <Image
                  src="/logo.png"
                  alt="Sarcárnico"
                  fill
                  className="object-contain"
                />
              </div>
              <span className="font-display text-lg md:text-xl font-extrabold tracking-wide text-white group-hover:text-brand transition-colors">
                SARC<span className="text-brand">ÁRNICO</span>
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-8">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={`text-sm font-medium tracking-wide transition-colors ${isActive(item.href)
                    ? 'text-brand border-b-2 border-brand pb-1'
                    : 'text-neutral-400 hover:text-white'
                  }`}
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* Header Action Buttons */}
          <div className="flex items-center space-x-2">

            {/* Search Button (Redirects to Catalog page) */}
            <Link
              href="/catalogo"
              className="text-neutral-400 hover:text-white p-2.5 rounded-full hover:bg-white/5 transition-all"
              aria-label="Buscar productos"
            >
              <Search className="h-5 w-5" />
            </Link>

            {/* Mobile menu button */}
            <button
              type="button"
              className="md:hidden p-2 text-neutral-400 hover:text-white rounded-full transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <span className="sr-only">Abrir menú principal</span>
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>

          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/5 bg-[#171314]/95 backdrop-blur-md">
          <div className="px-2 pt-2 pb-4 space-y-1 sm:px-3">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2.5 rounded-md text-base font-medium transition-colors ${isActive(item.href)
                    ? 'bg-white/5 text-brand font-semibold'
                    : 'text-neutral-400 hover:bg-white/5 hover:text-white'
                  }`}
              >
                {item.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
