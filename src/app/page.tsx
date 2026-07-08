'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import { supabase } from '../lib/supabase';
import { Category, Product } from '../types';
import {
  MessageCircle, ShoppingBag, ChevronRight, Zap, Clock, MapPin, Navigation
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import {
  buildWhatsAppUrl, buildGoogleMapsDirectionsUrl, buildWazeUrl, buildGoogleMapsEmbedUrl,
  STORE_ADDRESS, STORE_HOURS,
} from '@/lib/site-config';

export default function Home() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  // Check admin session
  useEffect(() => {
    async function checkSession() {
      const { data } = await supabase.auth.getSession();
      if (data?.session) {
        setIsAdmin(true);
      }
    }
    checkSession();
  }, []);

  // Fetch data on mount
  useEffect(() => {
    async function fetchData() {
      try {
        const [catRes, prodRes] = await Promise.all([
          supabase.from('sarcarnico_categories').select().order('name'),
          supabase.from('sarcarnico_products').select().order('created_at'),
        ]);

        const catData = catRes.data;
        const prodData = prodRes.data;

        if (catData && catData.length > 0) {
          setCategories(catData);
        } else {
          const { mockCategories } = require('@/data/mockData');
          setCategories(mockCategories);
        }

        if (prodData && prodData.length > 0) {
          setProducts(prodData);
        } else {
          const { mockProducts } = require('@/data/mockData');
          setProducts(mockProducts);
        }
      } catch (e) {
        console.error('Error loading catalog data', e);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const featuredProducts = useMemo(() => {
    const inStock = products.filter(p => p.in_stock);
    const featured = inStock.filter(p => p.featured);
    const rest = inStock.filter(p => !p.featured);
    // Show featured first, then fill up with the rest of the in-stock catalog
    return [...featured, ...rest].slice(0, 8);
  }, [products]);

  const handleWhatsAppClick = () => {
    window.open(buildWhatsAppUrl('¡Hola Sarcárnico! Quiero ver qué stock tienen disponible hoy.'), '_blank');
  };

  if (loading) {
    return (
      <div className="bg-[#121013] min-h-screen text-[#f6f3f1] flex flex-col font-sans">
        <Header />
        <div className="flex-1 flex items-center justify-center py-32">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand"></div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <>
      {isAdmin && (
        <div className="bg-neutral-950 border-b border-brand/20 py-2.5 px-4 flex flex-col sm:flex-row items-center justify-between text-[11px] text-neutral-300 shrink-0 select-none z-50 relative font-sans gap-2">
          <div className="flex items-center space-x-2">
            <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            <span className="font-semibold text-white uppercase tracking-wider">Modo Administrador Activo</span>
          </div>
          <div className="flex items-center space-x-4">
            <Link href="/admin01" className="text-brand hover:underline font-semibold uppercase tracking-wider">
              Ir al Panel de Control
            </Link>
            <button
              onClick={async () => {
                await supabase.auth.signOut();
                window.location.reload();
              }}
              className="text-red-400 hover:text-red-300 cursor-pointer font-semibold uppercase tracking-wider"
            >
              Salir
            </button>
          </div>
        </div>
      )}

      <Header />

      <main className="flex-1 bg-[#121013] pb-24 overflow-x-hidden">

        {/* Hero */}
        <section className="relative px-4 sm:px-6 lg:px-8 pt-16 pb-14 sm:pt-20 sm:pb-20 text-center overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-brand/10 rounded-full blur-[140px] pointer-events-none" />

          <div className="relative max-w-2xl mx-auto space-y-6">
            <div className="relative h-24 w-24 sm:h-28 sm:w-28 mx-auto">
              <Image src="/logo.png" alt="Sarcárnico" fill className="object-contain" />
            </div>

            <div className="inline-flex items-center space-x-1.5 bg-brand/10 border border-brand/25 rounded-full px-3.5 py-1 text-[10px] text-brand uppercase tracking-wider font-bold">
              <Zap className="h-3 w-3" />
              <span>Stock que se renueva y se agota rápido</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
              Productos de calidad a precio bajo,<br className="hidden sm:block" /> mientras dure el stock
            </h1>

            <p className="text-neutral-400 text-sm sm:text-base max-w-lg mx-auto leading-relaxed">
              Revisa el catálogo actualizado y aparta tu pedido por WhatsApp. Nuestros lotes se venden entre 1 y 5 días, así que lo que ves hoy puede no estar mañana.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                href="/catalogo"
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-brand hover:bg-brand-hover hover:scale-105 active:scale-95 text-white text-sm font-semibold px-7 py-3.5 rounded-xl shadow-lg hover:shadow-brand/30 transition-all duration-300"
              >
                <ShoppingBag className="h-4.5 w-4.5" />
                <span>Ver Catálogo Completo</span>
              </Link>
              <button
                onClick={handleWhatsAppClick}
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-neutral-900 hover:bg-neutral-800 border border-white/10 hover:border-green-600/50 text-white text-sm font-semibold px-7 py-3.5 rounded-xl transition-all duration-300 cursor-pointer"
              >
                <MessageCircle className="h-4.5 w-4.5 text-green-500" />
                <span>Escríbenos por WhatsApp</span>
              </button>
            </div>
          </div>
        </section>

        {/* Featured / urgent products */}
        {featuredProducts.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20 text-center">
            <div className="space-y-2 mb-10">
              <div className="inline-flex items-center space-x-1 bg-ember/10 border border-ember/20 rounded-full px-3 py-1 text-[9px] text-ember uppercase tracking-wider font-semibold">
                <Zap className="h-3 w-3" />
                <span>Disponible Hoy</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Lo que hay en stock ahora
              </h2>
              <p className="text-neutral-400 text-xs sm:text-sm max-w-lg mx-auto">
                Estos productos se están vendiendo rápido. Consulta disponibilidad antes de que se agoten.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-10 text-left">
              {featuredProducts.map((product) => (
                <div key={product.id} className="hover:scale-[1.02] transition-all duration-300">
                  <ProductCard product={product} />
                </div>
              ))}
            </div>

            <Link
              href="/catalogo"
              className="inline-flex items-center space-x-2 bg-neutral-900 hover:bg-neutral-800 border border-white/10 hover:border-brand/30 rounded-xl px-7 py-3 text-xs font-semibold text-brand hover:text-white transition-all shadow-md hover:scale-105 active:scale-95"
            >
              <span>Ver Catálogo Completo</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </section>
        )}

        {/* Cómo pedir - 3 pasos */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20 text-center">
          <div className="space-y-2 mb-10">
            <div className="inline-flex items-center space-x-1 bg-brand/10 border border-brand/20 rounded-full px-3 py-1 text-[9px] text-brand uppercase tracking-wider font-semibold">
              <ShoppingBag className="h-3 w-3" />
              <span>Paso a Paso</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
              ¿Cómo comprar en Sarcárnico?
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left font-sans">
            <div className="glass-premium rounded-2xl p-7 border border-white/5 hover:border-brand/30 hover:shadow-lg transition-all duration-300 flex flex-col space-y-3">
              <div className="p-3 bg-brand/10 border border-brand/25 rounded-xl text-brand w-fit">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <h4 className="font-display text-base font-bold text-white">Revisa el catálogo</h4>
              <p className="text-neutral-400 text-xs leading-relaxed">
                Mira el stock disponible hoy, actualizado directamente por el local.
              </p>
            </div>

            <div className="glass-premium rounded-2xl p-7 border border-white/5 hover:border-brand/30 hover:shadow-lg transition-all duration-300 flex flex-col space-y-3">
              <div className="p-3 bg-brand/10 border border-brand/25 rounded-xl text-brand w-fit">
                <MessageCircle className="h-5 w-5" />
              </div>
              <h4 className="font-display text-base font-bold text-white">Consulta por WhatsApp</h4>
              <p className="text-neutral-400 text-xs leading-relaxed">
                Escríbenos el producto que quieres y te confirmamos disponibilidad al instante.
              </p>
            </div>

            <div className="glass-premium rounded-2xl p-7 border border-white/5 hover:border-brand/30 hover:shadow-lg transition-all duration-300 flex flex-col space-y-3">
              <div className="p-3 bg-brand/10 border border-brand/25 rounded-xl text-brand w-fit">
                <Navigation className="h-5 w-5" />
              </div>
              <h4 className="font-display text-base font-bold text-white">Retira o coordina despacho</h4>
              <p className="text-neutral-400 text-xs leading-relaxed">
                Usa el mapa para llegar directo al local, o coordina la entrega con nosotros.
              </p>
            </div>
          </div>
        </section>

        {/* Ubicación */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-2 mb-10 text-center">
            <div className="inline-flex items-center space-x-1 bg-brand/10 border border-brand/20 rounded-full px-3 py-1 text-[9px] text-brand uppercase tracking-wider font-semibold">
              <MapPin className="h-3 w-3" />
              <span>Ubicación</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Visítanos o retira tu pedido
            </h2>
          </div>

          <div className="glass-premium rounded-3xl overflow-hidden border border-white/5 shadow-2xl grid grid-cols-1 lg:grid-cols-12">

            {/* Map embed */}
            <div className="lg:col-span-7 relative h-72 lg:h-auto min-h-[320px] bg-neutral-900">
              <iframe
                src={buildGoogleMapsEmbedUrl()}
                title="Ubicación de Sarcárnico"
                className="absolute inset-0 w-full h-full border-0 grayscale-[30%] contrast-125"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            {/* Address + action buttons */}
            <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-center space-y-6">
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <MapPin className="h-5 w-5 text-brand shrink-0 mt-0.5" />
                  <p className="text-white font-medium leading-relaxed">{STORE_ADDRESS}</p>
                </div>
                <div className="flex items-start space-x-3">
                  <Clock className="h-5 w-5 text-brand shrink-0 mt-0.5" />
                  <p className="text-neutral-400 text-sm leading-relaxed">{STORE_HOURS}</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <a
                  href={buildGoogleMapsDirectionsUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center space-x-2 bg-brand hover:bg-brand-hover text-white text-xs font-semibold px-5 py-3 rounded-xl shadow-lg hover:shadow-brand/30 transition-all duration-300 hover:scale-105 active:scale-95"
                >
                  <Navigation className="h-4 w-4" />
                  <span>Cómo llegar (Google Maps)</span>
                </a>
                <a
                  href={buildWazeUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center space-x-2 bg-neutral-900 hover:bg-neutral-800 border border-white/10 hover:border-white/20 text-white text-xs font-semibold px-5 py-3 rounded-xl transition-all duration-300 hover:scale-105 active:scale-95"
                >
                  <Navigation className="h-4 w-4 text-[#33ccff]" />
                  <span>Abrir en Waze</span>
                </a>
              </div>
            </div>

          </div>
        </section>

      </main>

      <Footer />
    </>
  );
}
