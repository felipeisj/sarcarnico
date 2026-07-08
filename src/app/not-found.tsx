'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#121013] flex flex-col items-center justify-center px-6 text-center font-sans">
      <div className="space-y-8 max-w-md flex flex-col items-center animate-fade-in">
        {/* Logo */}
        <Link
          href="/"
          className="relative h-32 w-32 transform hover:scale-105 transition-all duration-300 flex items-center justify-center rounded-[2rem] overflow-hidden bg-white/5"
        >
          <img
            src="/logo.png"
            alt="Sarcárnico Logo"
            className="object-contain w-full h-full p-3"
          />
        </Link>

        {/* Text details */}
        <div className="space-y-3">
          <span className="text-[10px] text-brand font-bold uppercase tracking-wider bg-brand/10 px-3 py-1 rounded-full border border-brand/20">
            Error 404
          </span>
          <h1 className="font-display text-3xl font-bold text-white tracking-tight leading-tight">
            Página No Encontrada
          </h1>
          <p className="text-neutral-400 text-sm leading-relaxed">
            Parece que esto ya no está disponible o el enlace ingresado es incorrecto.
          </p>
        </div>

        {/* Action Button */}
        <Link
          href="/"
          className="inline-flex items-center justify-center space-x-2 bg-brand hover:bg-brand-hover text-white text-xs font-semibold px-6 py-3 rounded-xl shadow-lg hover:shadow-brand/30 transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Volver a la Web</span>
        </Link>
      </div>
    </main>
  );
}
