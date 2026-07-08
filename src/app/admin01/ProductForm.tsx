'use client';

import React, { useState, useEffect } from 'react';
import { Product, Category } from '@/types';
import { createProduct, updateProduct, uploadImage } from './actions';
import { X, Upload, Save, AlertCircle, Image as ImageIcon } from 'lucide-react';
import Image from 'next/image';
import { getCloudinaryUrl } from '@/lib/cloudinary-helper';

interface ProductFormProps {
  product?: Product | null; // If present, we are editing
  categories: Category[];
  onClose: () => void;
  onSuccess: () => void;
}

export default function ProductForm({ product, categories, onClose, onSuccess }: ProductFormProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [offerPrice, setOfferPrice] = useState('');
  const [wholesalePrice, setWholesalePrice] = useState('');
  const [stockQuantity, setStockQuantity] = useState('');
  const [expirationDate, setExpirationDate] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageUrl2, setImageUrl2] = useState('');
  const [imageUrl3, setImageUrl3] = useState('');
  const [inStock, setInStock] = useState(true);
  const [lowStock, setLowStock] = useState(false);
  const [featured, setFeatured] = useState(false);
  const [supplier, setSupplier] = useState('');

  // Statuses
  const [uploading, setUploading] = useState(false);
  const [uploading2, setUploading2] = useState(false);
  const [uploading3, setUploading3] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Load product data if editing
  useEffect(() => {
    if (product) {
      setName(product.name || '');
      setDescription(product.description || '');
      setPrice(product.price?.toString() || '');
      setOfferPrice(product.offer_price?.toString() || '');
      setWholesalePrice(product.wholesale_price?.toString() || '');
      setStockQuantity(product.stock_quantity?.toString() ?? '');
      setExpirationDate(product.expiration_date || '');
      setCategoryId(product.category_id || '');
      setImageUrl(product.image_url || '');
      setImageUrl2(product.image_url_2 || '');
      setImageUrl3(product.image_url_3 || '');
      setInStock(product.in_stock);
      setLowStock(product.low_stock || false);
      setFeatured(product.featured);
      setSupplier(product.supplier || '');
    } else {
      setImageUrl('');
      setImageUrl2('');
      setImageUrl3('');
      setLowStock(false);
      setSupplier('');
      setWholesalePrice('');
      setStockQuantity('');
      setExpirationDate('');
      // Default category to first item if available
      if (categories.length > 0) {
        setCategoryId(categories[0].id);
      }
    }
  }, [product, categories]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, index: 1 | 2 | 3) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (index === 1) setUploading(true);
    else if (index === 2) setUploading2(true);
    else if (index === 3) setUploading3(true);

    setErrorMsg('');

    try {
      const formData = new FormData();
      formData.append('file', file);

      // We upload to Cloudinary using server action. The directory name is set as products.
      const res = await uploadImage(formData, 'products');

      if (res.success && res.public_id) {
        if (index === 1) setImageUrl(res.public_id);
        else if (index === 2) setImageUrl2(res.public_id);
        else if (index === 3) setImageUrl3(res.public_id);
      } else {
        throw new Error(res.error || 'Falló la carga de imagen');
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error al subir la imagen.');
    } finally {
      if (index === 1) setUploading(false);
      else if (index === 2) setUploading2(false);
      else if (index === 3) setUploading3(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price || !categoryId) {
      setErrorMsg('Por favor completa todos los campos requeridos (*).');
      return;
    }

    setSaving(true);
    setErrorMsg('');

    const parsedPrice = parseInt(price);
    const parsedOfferPrice = offerPrice ? parseInt(offerPrice) : undefined;
    const parsedWholesalePrice = wholesalePrice ? parseInt(wholesalePrice) : undefined;
    const parsedStockQuantity = stockQuantity ? parseInt(stockQuantity) : undefined;

    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      setErrorMsg('El precio debe ser un número positivo.');
      setSaving(false);
      return;
    }

    if (parsedOfferPrice !== undefined && (isNaN(parsedOfferPrice) || parsedOfferPrice >= parsedPrice || parsedOfferPrice <= 0)) {
      setErrorMsg('El precio de oferta debe ser menor que el precio original.');
      setSaving(false);
      return;
    }

    if (parsedWholesalePrice !== undefined && (isNaN(parsedWholesalePrice) || parsedWholesalePrice <= 0)) {
      setErrorMsg('El precio por mayor debe ser un número positivo.');
      setSaving(false);
      return;
    }

    const payload = {
      name,
      description,
      price: parsedPrice,
      offer_price: parsedOfferPrice,
      wholesale_price: parsedWholesalePrice,
      category_id: categoryId,
      image_url: imageUrl,
      image_url_2: imageUrl2 || undefined,
      image_url_3: imageUrl3 || undefined,
      in_stock: inStock,
      low_stock: lowStock,
      featured,
      supplier: supplier || undefined,
      stock_quantity: parsedStockQuantity,
      expiration_date: expirationDate || undefined,
    };

    try {
      let res;
      if (product) {
        // Edit mode
        res = await updateProduct(product.id, payload);
      } else {
        // Create mode
        res = await createProduct(payload);
      }

      if (res.success) {
        onSuccess();
      } else {
        throw new Error(res.error);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error al guardar el producto.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div
        className="w-full max-w-lg bg-[#171314] border border-white/10 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-white/5 flex items-center justify-between shrink-0">
          <h3 className="font-display text-lg font-bold text-white">
            {product ? 'Editar Producto' : 'Agregar Nuevo Producto'}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {errorMsg && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start space-x-3 text-xs text-red-400">
              <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Product Name */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider block">
              Nombre del Producto *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Asado de Tira (1kg)"
              className="w-full px-4 py-2.5 bg-neutral-950 border border-white/10 hover:border-white/20 focus:border-brand rounded-xl text-sm text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-brand transition-all"
            />
          </div>

          {/* Pricing Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider block">
                Precio Detalle ($ CLP) *
              </label>
              <input
                type="number"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="6990"
                className="w-full px-4 py-2.5 bg-neutral-950 border border-white/10 hover:border-white/20 focus:border-brand rounded-xl text-sm text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-brand transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider block">
                Precio de Oferta ($ CLP)
              </label>
              <input
                type="number"
                value={offerPrice}
                onChange={(e) => setOfferPrice(e.target.value)}
                placeholder="Opcional. Ej: 5990"
                className="w-full px-4 py-2.5 bg-neutral-950 border border-white/10 hover:border-white/20 focus:border-brand rounded-xl text-sm text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-brand transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider block">
                Precio por Mayor ($ CLP)
              </label>
              <input
                type="number"
                value={wholesalePrice}
                onChange={(e) => setWholesalePrice(e.target.value)}
                placeholder="Opcional. Ej: 5490"
                className="w-full px-4 py-2.5 bg-neutral-950 border border-white/10 hover:border-white/20 focus:border-brand rounded-xl text-sm text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-brand transition-all"
              />
            </div>
          </div>

          {/* Stock quantity & expiration Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider block">
                Cantidad en Stock
              </label>
              <input
                type="number"
                min="0"
                value={stockQuantity}
                onChange={(e) => setStockQuantity(e.target.value)}
                placeholder="Ej. 8"
                className="w-full px-4 py-2.5 bg-neutral-950 border border-white/10 hover:border-white/20 focus:border-brand rounded-xl text-sm text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-brand transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider block">
                Fecha de Vencimiento
              </label>
              <input
                type="date"
                value={expirationDate}
                onChange={(e) => setExpirationDate(e.target.value)}
                className="w-full px-4 py-2.5 bg-neutral-950 border border-white/10 hover:border-white/20 focus:border-brand rounded-xl text-sm text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-brand transition-all [color-scheme:dark]"
              />
            </div>
          </div>

          {/* Category Dropdown */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider block">
              Categoría *
            </label>
            <select
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full bg-neutral-950 border border-white/10 hover:border-white/20 focus:border-brand rounded-xl py-2.5 px-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-brand transition-all"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider block">
              Descripción del Producto
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalla el corte, peso aproximado, etc."
              className="w-full px-4 py-2.5 bg-neutral-950 border border-white/10 hover:border-white/20 focus:border-brand rounded-xl text-sm text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-brand transition-all resize-none"
            />
          </div>

          {/* Supplier (internal only) */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider block">
              Proveedor <span className="normal-case text-neutral-500 font-normal">(nota interna, no se muestra en el catálogo)</span>
            </label>
            <input
              type="text"
              value={supplier}
              onChange={(e) => setSupplier(e.target.value)}
              placeholder="Ej. Proveedor Sur"
              className="w-full px-4 py-2.5 bg-neutral-950 border border-white/10 hover:border-white/20 focus:border-brand rounded-xl text-sm text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-brand transition-all"
            />
          </div>

          {/* Images Section */}
          <div className="space-y-4 border-t border-white/5 pt-4">
            <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider block">
              Imágenes del Producto (Hasta 3)
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-sans">
              {/* Image 1 (Principal) */}
              <div className="space-y-2">
                <label className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider block">
                  Principal *
                </label>
                <div className="relative h-28 w-full rounded-xl overflow-hidden bg-neutral-950 border border-white/10 flex items-center justify-center group">
                  {imageUrl ? (
                    <Image
                      src={getCloudinaryUrl(imageUrl, 'thumbnail')}
                      alt="Principal"
                      fill
                      sizes="(max-width: 640px) 100vw, 33vw"
                      className="object-cover"
                    />
                  ) : (
                    <ImageIcon className="h-6 w-6 text-neutral-600" />
                  )}
                  {/* Overlay upload trigger */}
                  <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center cursor-pointer">
                    {uploading ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-t border-b border-brand" />
                    ) : (
                      <>
                        <Upload className="h-4 w-4 text-white mb-1" />
                        <span className="text-[9px] text-white font-medium">Subir</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, 1)}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>
                </div>
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="ID de Cloudinary o URL"
                  className="w-full px-2.5 py-1.5 bg-neutral-950/80 border border-white/10 focus:border-brand rounded-lg text-[10px] text-white focus:outline-none focus:ring-1 focus:ring-brand transition-all"
                />
              </div>

              {/* Image 2 (Opcional) */}
              <div className="space-y-2">
                <label className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider block">
                  Imagen 2 (Opcional)
                </label>
                <div className="relative h-28 w-full rounded-xl overflow-hidden bg-neutral-950 border border-white/10 flex items-center justify-center group">
                  {imageUrl2 ? (
                    <Image
                      src={getCloudinaryUrl(imageUrl2, 'thumbnail')}
                      alt="Secundaria 2"
                      fill
                      sizes="(max-width: 640px) 100vw, 33vw"
                      className="object-cover"
                    />
                  ) : (
                    <ImageIcon className="h-6 w-6 text-neutral-600" />
                  )}
                  {/* Overlay upload trigger */}
                  <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center cursor-pointer">
                    {uploading2 ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-t border-b border-brand" />
                    ) : (
                      <>
                        <Upload className="h-4 w-4 text-white mb-1" />
                        <span className="text-[9px] text-white font-medium">Subir</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, 2)}
                      disabled={uploading2}
                      className="hidden"
                    />
                  </label>
                </div>
                <input
                  type="text"
                  value={imageUrl2}
                  onChange={(e) => setImageUrl2(e.target.value)}
                  placeholder="ID de Cloudinary o URL"
                  className="w-full px-2.5 py-1.5 bg-neutral-950/80 border border-white/10 focus:border-brand rounded-lg text-[10px] text-white focus:outline-none focus:ring-1 focus:ring-brand transition-all"
                />
              </div>

              {/* Image 3 (Opcional) */}
              <div className="space-y-2">
                <label className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider block">
                  Imagen 3 (Opcional)
                </label>
                <div className="relative h-28 w-full rounded-xl overflow-hidden bg-neutral-950 border border-white/10 flex items-center justify-center group">
                  {imageUrl3 ? (
                    <Image
                      src={getCloudinaryUrl(imageUrl3, 'thumbnail')}
                      alt="Secundaria 3"
                      fill
                      sizes="(max-width: 640px) 100vw, 33vw"
                      className="object-cover"
                    />
                  ) : (
                    <ImageIcon className="h-6 w-6 text-neutral-600" />
                  )}
                  {/* Overlay upload trigger */}
                  <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center cursor-pointer">
                    {uploading3 ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-t border-b border-brand" />
                    ) : (
                      <>
                        <Upload className="h-4 w-4 text-white mb-1" />
                        <span className="text-[9px] text-white font-medium">Subir</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, 3)}
                      disabled={uploading3}
                      className="hidden"
                    />
                  </label>
                </div>
                <input
                  type="text"
                  value={imageUrl3}
                  onChange={(e) => setImageUrl3(e.target.value)}
                  placeholder="ID de Cloudinary o URL"
                  className="w-full px-2.5 py-1.5 bg-neutral-950/80 border border-white/10 focus:border-brand rounded-lg text-[10px] text-white focus:outline-none focus:ring-1 focus:ring-brand transition-all"
                />
              </div>
            </div>
          </div>

          {/* Toggles Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-white/5 pt-4">

            {/* In Stock */}
            <label className="flex items-center space-x-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => setInStock(e.target.checked)}
                className="h-4 w-4 rounded border-white/10 bg-neutral-950 text-brand focus:ring-brand focus:ring-offset-neutral-900"
              />
              <span className="text-xs font-medium text-neutral-300">
                Disponible (Stock)
              </span>
            </label>

            {/* Low Stock urgency flag */}
            <label className="flex items-center space-x-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={lowStock}
                onChange={(e) => setLowStock(e.target.checked)}
                className="h-4 w-4 rounded border-white/10 bg-neutral-950 text-brand focus:ring-brand focus:ring-offset-neutral-900"
              />
              <span className="text-xs font-medium text-neutral-300">
                Últimas unidades
              </span>
            </label>

            {/* Featured */}
            <label className="flex items-center space-x-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="h-4 w-4 rounded border-white/10 bg-neutral-950 text-brand focus:ring-brand focus:ring-offset-neutral-900"
              />
              <span className="text-xs font-medium text-neutral-300">
                Destacado (Catálogo)
              </span>
            </label>

          </div>
        </form>

        {/* Footer actions */}
        <div className="px-6 py-4 border-t border-white/5 bg-[#0e0b0c]/80 flex justify-end space-x-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-neutral-900 hover:bg-neutral-800 border border-white/10 rounded-xl text-xs font-semibold text-neutral-400 hover:text-white transition-colors"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving || uploading}
            className="px-6 py-2.5 bg-brand hover:bg-brand-hover disabled:bg-neutral-800 disabled:text-neutral-500 text-white rounded-xl font-semibold shadow-lg hover:shadow-brand/30 transition-all duration-300 flex items-center space-x-2 text-xs"
          >
            {saving ? (
              <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>Guardar Producto</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
