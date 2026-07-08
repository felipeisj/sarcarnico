import React from 'react';
import Link from 'next/link';
import { WHATSAPP_NUMBER, STORE_ADDRESS, STORE_HOURS } from '@/lib/site-config';

export default function Footer() {
  return (
    <footer className="bg-[#0e0b0c] border-t border-white/5 py-12 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

          {/* Brand Info */}
          <div>
            <span className="font-display text-2xl font-extrabold tracking-wide text-white">
              SARC<span className="text-brand">ÁRNICO</span>
            </span>
            <p className="mt-4 text-sm text-neutral-400 leading-relaxed max-w-sm">
              Stock fresco a precio bajo, renovado constantemente. Revisa el catálogo y aparta tu pedido antes de que se agote.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Navegación</h3>
            <ul className="mt-4 space-y-2">
              <li>
                <Link href="/" className="text-sm text-neutral-400 hover:text-brand transition-colors">
                  Inicio
                </Link>
              </li>
              <li>
                <Link href="/catalogo" className="text-sm text-neutral-400 hover:text-brand transition-colors">
                  Catálogo Completo
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact and schedule */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Contacto & Horarios</h3>
            <ul className="mt-4 space-y-2 text-sm text-neutral-400">
              <li>📍 {STORE_ADDRESS}</li>
              <li>💬 Pedidos vía WhatsApp: +{WHATSAPP_NUMBER}</li>
              <li>🕒 {STORE_HOURS}</li>
            </ul>
          </div>

        </div>

        <div className="mt-12 pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between">
          <p className="text-xs text-neutral-500">
            &copy; {new Date().getFullYear()} Sarcárnico. Todos los derechos reservados.
          </p>
          <p className="text-xs text-neutral-500 mt-2 sm:mt-0">
            Donde el Cliente NO siempre tiene la razón.
          </p>
        </div>
      </div>
    </footer>
  );
}
