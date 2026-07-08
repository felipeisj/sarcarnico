'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, isSupabaseMocked } from '@/lib/supabase';
import { Product, Category } from '@/types';
import { deleteProduct, updateProduct } from './actions';
import ProductForm from './ProductForm';
import CategoryForm from './CategoryForm';
import { formatPrice, formatShortDate } from '@/lib/utils';
import { getCloudinaryUrl } from '@/lib/cloudinary-helper';
import Image from 'next/image';
import {
  LogOut, Plus, Trash2, Edit, Check, X,
  ShoppingBag, AlertTriangle, ExternalLink,
  Layers, Zap, Star
} from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboard() {
  const router = useRouter();

  // Auth state
  const [session, setSession] = useState<any>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Tabs state
  const [activeTab, setActiveTab] = useState<'products' | 'categories'>('products');

  // Data states
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [formOpen, setFormOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const [categoryFormOpen, setCategoryFormOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);

  // Supplier filter (helps track which batches came from which proveedor)
  const [supplierFilter, setSupplierFilter] = useState('todos');

  // Check authentication on mount
  useEffect(() => {
    async function checkAuth() {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        router.push('/login');
      } else {
        setSession(data.session);
        fetchData();
      }
      setCheckingAuth(false);
    }
    checkAuth();
  }, [router]);

  async function fetchData() {
    setLoading(true);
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
      console.error('Error fetching data for admin panel', e);
    } finally {
      setLoading(false);
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  const handleToggleField = async (prod: Product, field: 'in_stock' | 'low_stock' | 'featured') => {
    const updatedValue = !prod[field];

    // Optimistic state update
    setProducts(prev =>
      prev.map(p => p.id === prod.id ? { ...p, [field]: updatedValue } : p)
    );

    try {
      const res = await updateProduct(prod.id, { [field]: updatedValue });
      if (!res.success) {
        throw new Error(res.error);
      }
    } catch (err) {
      console.error(`Failed to toggle ${field}`, err);
      // Revert optimistic update on fail
      setProducts(prev =>
        prev.map(p => p.id === prod.id ? { ...p, [field]: !updatedValue } : p)
      );
    }
  };

  const handleUpdateQuantity = async (prod: Product, quantity: number | undefined) => {
    // Optimistic state update
    setProducts(prev =>
      prev.map(p => p.id === prod.id ? { ...p, stock_quantity: quantity } : p)
    );

    try {
      const res = await updateProduct(prod.id, { stock_quantity: quantity });
      if (!res.success) {
        throw new Error(res.error);
      }
    } catch (err) {
      console.error('Failed to update stock quantity', err);
      setProducts(prev =>
        prev.map(p => p.id === prod.id ? { ...p, stock_quantity: prod.stock_quantity } : p)
      );
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar este producto? Esta acción no se puede deshacer.')) {
      return;
    }

    try {
      const res = await deleteProduct(id);
      if (res.success) {
        setProducts(prev => prev.filter(p => p.id !== id));
      } else {
        throw new Error(res.error);
      }
    } catch (err) {
      alert('Error al eliminar producto.');
      console.error(err);
    }
  };

  const handleOpenCreateForm = () => {
    setSelectedProduct(null);
    setFormOpen(true);
  };

  const handleOpenEditForm = (prod: Product) => {
    setSelectedProduct(prod);
    setFormOpen(true);
  };

  const handleFormSuccess = () => {
    setFormOpen(false);
    setSelectedProduct(null);
    fetchData(); // Refresh list
  };

  // Distinct supplier list derived from current products, for the filter dropdown
  const supplierOptions = useMemo(() => {
    const suppliers = products.map(p => p.supplier).filter(Boolean) as string[];
    return Array.from(new Set(suppliers)).sort();
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (supplierFilter === 'todos') return products;
    if (supplierFilter === 'sin-proveedor') return products.filter(p => !p.supplier);
    return products.filter(p => p.supplier === supplierFilter);
  }, [products, supplierFilter]);

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#121013] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand"></div>
      </div>
    );
  }

  if (!session) return null; // Router handles redirect

  return (
    <div className="min-h-screen bg-[#121013] flex flex-col">

      {/* Top Navbar */}
      <header className="sticky top-0 z-40 glass w-full border-b border-white/5 py-4 shrink-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <span className="font-display text-2xl font-extrabold tracking-wide text-white">
              SARC<span className="text-brand">ÁRNICO</span>
            </span>
            <span className="h-5 w-px bg-white/10 hidden sm:inline" />
            <span className="text-xs font-medium text-neutral-400 hidden sm:inline bg-white/5 px-3 py-1 rounded-full border border-white/5">
              Panel Administrativo
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <Link
              href="/catalogo"
              target="_blank"
              className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 border border-white/10 hover:border-brand/30 rounded-xl text-xs font-semibold text-brand hover:text-white transition-all flex items-center space-x-1.5"
            >
              <span>Ver Catálogo</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <button
              onClick={handleLogout}
              className="p-2 bg-red-500/10 hover:bg-red-500 hover:text-white text-red-400 rounded-xl border border-red-500/20 hover:border-red-500 transition-all duration-300"
              title="Cerrar sesión"
            >
              <LogOut className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">

        {/* Mock Fallback Warning Banner */}
        {isSupabaseMocked && (
          <div className="mb-8 p-4 bg-brand/10 border border-brand/20 rounded-2xl flex items-start space-x-3 text-xs text-brand animate-fade-in shadow-lg">
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <strong className="block text-white font-semibold mb-0.5">Modo de Simulación Local Activo</strong>
              <p className="text-neutral-300 leading-relaxed">
                El sistema detectó que no has configurado tus credenciales de Supabase en `.env.local`.
                Estás visualizando datos locales mockeados. Puedes agregar, editar y eliminar productos; sin embargo, los cambios solo se guardarán temporalmente en memoria del navegador hasta que se reinicie la app. Conecta tu Supabase para persistencia real.
              </p>
            </div>
          </div>
        )}

        {/* Dashboard Title & Buttons */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/5 pb-8 mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-white">
              {activeTab === 'products' ? 'Catálogo de Productos' : 'Categorías de Productos'}
            </h1>
            <p className="text-xs text-neutral-400 mt-1">
              {activeTab === 'products'
                ? 'Crea productos, define precios y actualiza el stock al instante con los botones rápidos.'
                : 'Gestiona las categorías de la tienda y edita sus imágenes de portada.'}
            </p>
          </div>

          {activeTab === 'products' && (
            <button
              onClick={handleOpenCreateForm}
              className="w-full sm:w-auto px-5 py-3 bg-brand hover:bg-brand-hover text-white rounded-xl text-xs font-semibold shadow-lg hover:shadow-brand/30 transition-all duration-300 flex items-center justify-center space-x-2 shrink-0 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Agregar Producto</span>
            </button>
          )}
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-1.5 bg-neutral-950/60 border border-white/5 p-1 rounded-2xl mb-8 max-w-sm">
          <button
            onClick={() => setActiveTab('products')}
            className={`flex-1 flex items-center justify-center space-x-2 py-2.5 px-3 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer ${
              activeTab === 'products'
                ? 'bg-brand text-white shadow-md'
                : 'text-neutral-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Productos</span>
          </button>
          <button
            onClick={() => setActiveTab('categories')}
            className={`flex-1 flex items-center justify-center space-x-2 py-2.5 px-3 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer ${
              activeTab === 'categories'
                ? 'bg-brand text-white shadow-md'
                : 'text-neutral-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Layers className="h-4 w-4" />
            <span>Categorías</span>
          </button>
        </div>

        {/* Supplier filter (Products tab only) */}
        {activeTab === 'products' && supplierOptions.length > 0 && (
          <div className="flex items-center gap-3 mb-6 text-xs">
            <span className="text-neutral-400 uppercase tracking-wider font-semibold">Filtrar por proveedor:</span>
            <select
              value={supplierFilter}
              onChange={(e) => setSupplierFilter(e.target.value)}
              className="bg-neutral-950 border border-white/10 hover:border-white/20 focus:border-brand rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-brand transition-all"
            >
              <option value="todos">Todos los proveedores</option>
              {supplierOptions.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
              <option value="sin-proveedor">Sin proveedor asignado</option>
            </select>
          </div>
        )}

        {/* Loading / Data Table */}
        {loading ? (
          <div className="h-96 flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand"></div>
          </div>
        ) : activeTab === 'products' ? (
          <div className="glass-premium rounded-2xl overflow-hidden shadow-xl border border-white/5 animate-fade-in">
            {filteredProducts.length === 0 ? (
              <div className="py-24 text-center space-y-4">
                <div className="p-4 bg-neutral-900 rounded-full inline-block border border-white/5">
                  <ShoppingBag className="h-10 w-10 text-neutral-600" />
                </div>
                <div>
                  <h3 className="text-md font-semibold text-white">No hay productos para mostrar</h3>
                  <p className="text-xs text-neutral-400 mt-1 max-w-sm mx-auto">
                    Prueba cambiando el filtro de proveedor o agrega tu primer producto con el botón "Agregar Producto".
                  </p>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-neutral-950/60 border-b border-white/5 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                      <th className="py-4.5 px-4">Producto</th>
                      <th className="py-4.5 px-4">Categoría</th>
                      <th className="py-4.5 px-4">Proveedor</th>
                      <th className="py-4.5 px-4">Precio</th>
                      <th className="py-4.5 px-4">Vence</th>
                      <th className="py-4.5 px-4 text-center">Stock</th>
                      <th className="py-4.5 px-4 text-center">Últimas Unidades</th>
                      <th className="py-4.5 px-4 text-center">Destacado</th>
                      <th className="py-4.5 px-4 text-right sticky right-0 bg-neutral-950 border-l border-white/5 z-10">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-sm">
                    {filteredProducts.map((prod) => {
                      const categoryName = categories.find(c => c.id === prod.category_id)?.name || 'Sin Categoría';
                      const thumbUrl = getCloudinaryUrl(prod.image_url || '', 'adminThumb');

                      return (
                        <tr key={prod.id} className="hover:bg-white/[0.01] transition-colors group">

                          {/* Product Info */}
                          <td className="py-4 px-4 flex items-center space-x-3.5 min-w-64">
                            <div className="relative h-12 w-12 rounded-lg overflow-hidden bg-neutral-950 border border-white/10 shrink-0">
                              <Image
                                src={thumbUrl}
                                alt={prod.name}
                                fill
                                sizes="48px"
                                className="object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <span className="font-semibold text-white block truncate leading-tight">
                                {prod.name}
                              </span>
                              <span className="text-[10px] text-neutral-500 block truncate mt-1 leading-normal max-w-xs">
                                {prod.description || 'Sin descripción detallada.'}
                              </span>
                            </div>
                          </td>

                          {/* Category */}
                          <td className="py-4 px-4 text-neutral-300 min-w-32">
                            {categoryName}
                          </td>

                          {/* Supplier */}
                          <td className="py-4 px-4 text-neutral-400 min-w-32">
                            {prod.supplier || <span className="text-neutral-600 italic text-xs">-</span>}
                          </td>

                          {/* Price */}
                          <td className="py-4 px-4 min-w-32">
                            <div className="flex flex-col">
                              <span className="text-white font-medium">
                                {formatPrice(prod.offer_price || prod.price)}
                              </span>
                              {prod.offer_price && (
                                <span className="text-neutral-500 text-xs line-through">
                                  {formatPrice(prod.price)}
                                </span>
                              )}
                              {prod.wholesale_price && (
                                <span className="text-neutral-400 text-[10px] mt-0.5">
                                  Mayor: {formatPrice(prod.wholesale_price)}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Expiration date */}
                          <td className="py-4 px-4 text-neutral-400 text-xs min-w-24">
                            {prod.expiration_date ? formatShortDate(prod.expiration_date) : <span className="text-neutral-600 italic">-</span>}
                          </td>

                          {/* Stock Toggle Button + quantity */}
                          <td className="py-4 px-4 text-center">
                            <div className="flex flex-col items-center gap-1.5">
                              <button
                                onClick={() => handleToggleField(prod, 'in_stock')}
                                className={`mx-auto px-3 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-wider flex items-center space-x-1.5 border transition-all duration-300 cursor-pointer ${
                                  prod.in_stock
                                    ? 'bg-green-500/10 border-green-500/20 hover:border-green-500 text-green-400'
                                    : 'bg-red-500/10 border-red-500/20 hover:border-red-500 text-red-400'
                                }`}
                                title="Haz clic para cambiar estado de stock"
                              >
                                {prod.in_stock ? (
                                  <>
                                    <Check className="h-3 w-3" />
                                    <span>En Stock</span>
                                  </>
                                ) : (
                                  <>
                                    <X className="h-3 w-3" />
                                    <span>Sin Stock</span>
                                  </>
                                )}
                              </button>
                              <input
                                type="number"
                                min="0"
                                defaultValue={prod.stock_quantity ?? ''}
                                placeholder="Cant."
                                onBlur={(e) => {
                                  const raw = e.target.value;
                                  const parsed = raw === '' ? undefined : parseInt(raw);
                                  if (parsed === prod.stock_quantity) return;
                                  handleUpdateQuantity(prod, parsed);
                                }}
                                className="w-16 px-1.5 py-1 bg-neutral-950 border border-white/10 hover:border-white/20 focus:border-brand rounded-lg text-[11px] text-center text-white focus:outline-none focus:ring-1 focus:ring-brand transition-all"
                                title="Cantidad exacta en stock"
                              />
                            </div>
                          </td>

                          {/* Low stock quick toggle */}
                          <td className="py-4 px-4 text-center">
                            <button
                              onClick={() => handleToggleField(prod, 'low_stock')}
                              className={`mx-auto px-3 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-wider flex items-center space-x-1.5 border transition-all duration-300 cursor-pointer ${
                                prod.low_stock
                                  ? 'bg-brand/10 border-brand/30 hover:border-brand text-brand'
                                  : 'bg-neutral-900 border-white/10 hover:border-white/20 text-neutral-500'
                              }`}
                              title="Haz clic para activar/desactivar la urgencia de últimas unidades"
                            >
                              <Zap className="h-3 w-3" />
                              <span>{prod.low_stock ? 'Activo' : 'Normal'}</span>
                            </button>
                          </td>

                          {/* Featured quick toggle */}
                          <td className="py-4 px-4 text-center">
                            <button
                              onClick={() => handleToggleField(prod, 'featured')}
                              className={`mx-auto p-1.5 rounded-full border transition-all duration-300 cursor-pointer ${
                                prod.featured
                                  ? 'bg-white/10 border-white/20 text-white'
                                  : 'bg-neutral-900 border-white/10 text-neutral-600 hover:text-neutral-400'
                              }`}
                              title="Haz clic para destacar/quitar del inicio"
                            >
                              <Star className={`h-3.5 w-3.5 ${prod.featured ? 'fill-current' : ''}`} />
                            </button>
                          </td>

                          {/* Action triggers - always visible, pinned to the right so they're never scrolled out of view */}
                          <td className="py-4 px-4 text-right min-w-28 sticky right-0 bg-[#171314] group-hover:bg-[#1a1519] border-l border-white/5 z-10 transition-colors">
                            <div className="flex items-center justify-end space-x-2">
                              <button
                                onClick={() => handleOpenEditForm(prod)}
                                className="p-2 bg-neutral-900 border border-white/5 text-neutral-400 hover:text-brand hover:border-brand/30 rounded-lg transition-colors cursor-pointer"
                                title="Editar"
                              >
                                <Edit className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(prod.id)}
                                className="p-2 bg-neutral-900 border border-white/5 text-neutral-400 hover:text-red-400 hover:border-red-500/30 rounded-lg transition-colors cursor-pointer"
                                title="Eliminar"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>

                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          <div className="glass-premium rounded-2xl overflow-hidden shadow-xl border border-white/5 animate-fade-in font-sans">
            {categories.length === 0 ? (
              <div className="py-24 text-center space-y-4">
                <div className="p-4 bg-neutral-900 rounded-full inline-block border border-white/5">
                  <Layers className="h-10 w-10 text-neutral-600" />
                </div>
                <div>
                  <h3 className="text-md font-semibold text-white">No hay categorías disponibles</h3>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-neutral-950/60 border-b border-white/5 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                      <th className="py-4.5 px-4">Categoría</th>
                      <th className="py-4.5 px-4">Slug</th>
                      <th className="py-4.5 px-4">Descripción</th>
                      <th className="py-4.5 px-4 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-sm">
                    {categories.map((cat) => {
                      const thumbUrl = getCloudinaryUrl(cat.image_url || '', 'adminThumb');

                      return (
                        <tr key={cat.id} className="hover:bg-white/[0.01] transition-colors group">
                          {/* Image & Name */}
                          <td className="py-4 px-4 flex items-center space-x-3.5 min-w-64">
                            <div className="relative h-12 w-12 rounded-lg overflow-hidden bg-neutral-950 border border-white/10 shrink-0">
                              <Image
                                src={thumbUrl}
                                alt={cat.name}
                                fill
                                sizes="48px"
                                className="object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <span className="font-semibold text-white block truncate leading-tight">
                                {cat.name}
                              </span>
                            </div>
                          </td>

                          {/* Slug */}
                          <td className="py-4 px-4 text-neutral-400 font-mono text-xs min-w-32">
                            {cat.slug}
                          </td>

                          {/* Description */}
                          <td className="py-4 px-4 text-neutral-300 min-w-48 max-w-xs truncate">
                            {cat.description || <span className="text-neutral-600 italic text-xs">Sin descripción</span>}
                          </td>

                          {/* Actions */}
                          <td className="py-4 px-4 text-right min-w-24">
                            <div className="flex items-center justify-end space-x-2">
                              <button
                                onClick={() => {
                                  setSelectedCategory(cat);
                                  setCategoryFormOpen(true);
                                }}
                                className="p-2 bg-neutral-900 border border-white/5 text-neutral-400 hover:text-brand hover:border-brand/30 rounded-lg transition-colors cursor-pointer"
                                title="Editar Imagen / Info"
                              >
                                <Edit className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </main>

      {/* Form Dialog Modal Overlay for Products */}
      {formOpen && (
        <ProductForm
          product={selectedProduct}
          categories={categories}
          onClose={() => setFormOpen(false)}
          onSuccess={handleFormSuccess}
        />
      )}

      {/* Form Dialog Modal Overlay for Categories */}
      {categoryFormOpen && selectedCategory && (
        <CategoryForm
          category={selectedCategory}
          onClose={() => {
            setCategoryFormOpen(false);
            setSelectedCategory(null);
          }}
          onSuccess={() => {
            setCategoryFormOpen(false);
            setSelectedCategory(null);
            fetchData(); // Refresh list
          }}
        />
      )}

    </div>
  );
}
