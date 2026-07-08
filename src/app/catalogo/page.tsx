'use client';

import React, { useState, useMemo, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { supabase } from '@/lib/supabase';
import { Category, Product, CatalogFilters } from '@/types';
import { Search, SlidersHorizontal, Percent, ArrowUpDown, ChevronRight } from 'lucide-react';

function CatalogoContent() {
  const searchParams = useSearchParams();

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Initialize filters directly from URL params — avoids the race condition
  // where the URL-sync effect would clear ?category= before fetchData reads it
  const [filters, setFilters] = useState<CatalogFilters>({
    search: '',
    categorySlug: searchParams.get('category') || 'todos',
    onlyOffers: searchParams.get('offers') === 'true',
    sortBy: 'featured',
  });

  // Fetch data on mount
  useEffect(() => {
    async function fetchData() {
      try {
        const [catRes, prodRes] = await Promise.all([
          supabase.from('sarcarnico_categories').select().order('name'),
          supabase.from('sarcarnico_products').select().order('created_at')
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

  // Update URL search parameters when filters change for SEO & bookmarking
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (filters.categorySlug && filters.categorySlug !== 'todos') {
        url.searchParams.set('category', filters.categorySlug);
      } else {
        url.searchParams.delete('category');
      }

      if (filters.onlyOffers) {
        url.searchParams.set('offers', 'true');
      } else {
        url.searchParams.delete('offers');
      }

      window.history.replaceState({}, '', url.toString());
    }
  }, [filters.categorySlug, filters.onlyOffers]);

  // Compute filtered & sorted products
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // 1. Search filter
    if (filters.search.trim()) {
      const query = filters.search.toLowerCase();
      result = result.filter(
        p => p.name.toLowerCase().includes(query) || (p.description && p.description.toLowerCase().includes(query))
      );
    }

    // 2. Category filter
    if (filters.categorySlug !== 'todos') {
      const selectedCategory = categories.find(c => c.slug === filters.categorySlug);
      if (selectedCategory) {
        result = result.filter(p => p.category_id === selectedCategory.id);
      }
    }

    // 3. Offers filter
    if (filters.onlyOffers) {
      result = result.filter(p => Boolean(p.offer_price));
    }

    // 4. Sorting
    result.sort((a, b) => {
      const priceA = a.offer_price ?? a.price;
      const priceB = b.offer_price ?? b.price;

      if (filters.sortBy === 'price-asc') {
        return priceA - priceB;
      }
      if (filters.sortBy === 'price-desc') {
        return priceB - priceA;
      }
      if (filters.sortBy === 'newest') {
        return new Date(b.created_at || '').getTime() - new Date(a.created_at || '').getTime();
      }
      // 'featured'
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return 0;
    });

    return result;
  }, [products, categories, filters]);

  const activeCategoryName = useMemo(() => {
    if (filters.categorySlug === 'todos') return 'Todos los Productos';
    return categories.find(c => c.slug === filters.categorySlug)?.name || 'Categoría';
  }, [categories, filters.categorySlug]);

  return (
    <>
      <Header />

      <main className="flex-1 bg-[#121013] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Header of the catalog */}
          <div className="border-b border-white/5 pb-8 mb-10">
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              {activeCategoryName}
            </h1>
            <p className="text-xs sm:text-sm text-neutral-400 mt-2">
              El stock se renueva constante y se agota rápido. Consulta por WhatsApp para asegurar tu pedido.
            </p>
          </div>

          <div className="flex flex-col lg:flex-row gap-8">

            {/* Sidebar / Left Column Filters */}
            <aside className="w-full lg:w-64 shrink-0 space-y-8">

              {/* Categories Navigation Widget */}
              <div className="glass-premium rounded-2xl p-6 space-y-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Categorías
                </h3>
                <div className="space-y-1.5">
                  <button
                    onClick={() => setFilters(prev => ({ ...prev, categorySlug: 'todos' }))}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium tracking-wide transition-all ${
                      filters.categorySlug === 'todos'
                        ? 'bg-brand text-white shadow-md font-semibold'
                        : 'text-neutral-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <span>Todos los Productos</span>
                    <ChevronRight className="h-4 w-4 opacity-50" />
                  </button>
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => setFilters(prev => ({ ...prev, categorySlug: category.slug }))}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium tracking-wide transition-all ${
                        filters.categorySlug === category.slug
                          ? 'bg-brand text-white shadow-md font-semibold'
                          : 'text-neutral-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <span className="truncate pr-2">{category.name}</span>
                      <ChevronRight className="h-4 w-4 opacity-50" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Status and Offers Widget */}
              <div className="glass-premium rounded-2xl p-6 space-y-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Filtros Especiales
                </h3>

                {/* Only Offers Switch */}
                <label className="flex items-center justify-between cursor-pointer group">
                  <div className="flex items-center space-x-2.5">
                    <div className="p-1.5 bg-ember/10 border border-ember/20 rounded-lg text-ember">
                      <Percent className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-medium text-neutral-300 group-hover:text-white transition-colors">
                      Sólo Ofertas
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={filters.onlyOffers}
                    onChange={(e) => setFilters(prev => ({ ...prev, onlyOffers: e.target.checked }))}
                    className="h-4 w-4 rounded border-white/10 bg-neutral-950 text-brand focus:ring-brand focus:ring-offset-neutral-900"
                  />
                </label>
              </div>

            </aside>

            {/* Main Products Grid Column */}
            <div className="flex-1 space-y-6">

              {/* Search and Sort Topbar */}
              <div className="flex flex-col sm:flex-row items-center gap-4 bg-neutral-900/40 border border-white/5 rounded-2xl p-4">

                {/* Search Input */}
                <div className="relative w-full sm:flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
                  <input
                    type="text"
                    value={filters.search}
                    onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                    placeholder="Buscar por nombre o descripción..."
                    className="w-full pl-11 pr-4 py-2.5 bg-neutral-950 border border-white/10 hover:border-white/20 focus:border-brand rounded-xl text-sm text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-brand transition-all"
                  />
                </div>

                {/* Sorter Selector */}
                <div className="relative w-full sm:w-auto flex items-center space-x-2.5">
                  <ArrowUpDown className="h-4 w-4 text-neutral-500 shrink-0" />
                  <select
                    value={filters.sortBy}
                    onChange={(e: any) => setFilters(prev => ({ ...prev, sortBy: e.target.value }))}
                    className="w-full sm:w-48 bg-neutral-950 border border-white/10 hover:border-white/20 focus:border-brand rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-brand transition-all"
                  >
                    <option value="featured">Destacados Primero</option>
                    <option value="price-asc">Precio: Menor a Mayor</option>
                    <option value="price-desc">Precio: Mayor a Menor</option>
                    <option value="newest">Nuevos Ingresos</option>
                  </select>
                </div>

              </div>

              {/* Loader */}
              {loading ? (
                <div className="h-96 flex items-center justify-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand"></div>
                </div>
              ) : (
                <>
                  {/* Results Count Banner */}
                  <div className="flex items-center justify-between text-xs text-neutral-400 px-2">
                    <span>Mostrando {filteredProducts.length} productos</span>
                    {filters.search && <span>Búsqueda activa</span>}
                  </div>

                  {/* Grid */}
                  {filteredProducts.length === 0 ? (
                    <div className="h-96 glass-premium rounded-2xl flex flex-col items-center justify-center text-center p-6 space-y-4">
                      <SlidersHorizontal className="h-10 w-10 text-neutral-500" />
                      <div>
                        <h3 className="text-md font-semibold text-white">No encontramos coincidencias</h3>
                        <p className="text-xs text-neutral-400 mt-1 max-w-sm">
                          Prueba removiendo filtros especiales, cambiando la categoría o revisando la ortografía de tu búsqueda.
                        </p>
                      </div>
                      <button
                        onClick={() => setFilters({
                          search: '',
                          categorySlug: 'todos',
                          onlyOffers: false,
                          sortBy: 'featured',
                        })}
                        className="px-5 py-2 text-xs font-semibold bg-neutral-900 border border-white/10 hover:border-brand hover:text-white text-brand rounded-full transition-all duration-300"
                      >
                        Restablecer Filtros
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                      {filteredProducts.map((product) => (
                        <div key={product.id} className="animate-fade-in">
                          <ProductCard product={product} />
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

            </div>

          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default function Catalogo() {
  return (
    <Suspense fallback={
      <div className="bg-[#121013] min-h-screen text-[#f6f3f1] flex flex-col font-sans">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand"></div>
        </div>
        <Footer />
      </div>
    }>
      <CatalogoContent />
    </Suspense>
  );
}
