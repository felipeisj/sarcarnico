'use client';

import React, { useState, useEffect } from 'react';
import { Category } from '@/types';
import { updateCategory, uploadImage } from './actions';
import { X, Upload, Save, AlertCircle, Image as ImageIcon } from 'lucide-react';
import Image from 'next/image';
import { getCloudinaryUrl } from '@/lib/cloudinary-helper';

interface CategoryFormProps {
  category: Category; // Categories are only edited, not created/deleted per user request
  onClose: () => void;
  onSuccess: () => void;
}

export default function CategoryForm({ category, onClose, onSuccess }: CategoryFormProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  // Statuses
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Load category data on mount/change
  useEffect(() => {
    if (category) {
      setName(category.name || '');
      setDescription(category.description || '');
      setImageUrl(category.image_url || '');
    }
  }, [category]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setErrorMsg('');

    try {
      const formData = new FormData();
      formData.append('file', file);

      // Upload to Cloudinary 'categories' folder using server action
      const res = await uploadImage(formData, 'categories');

      if (res.success && res.public_id) {
        setImageUrl(res.public_id);
      } else {
        throw new Error(res.error || 'Falló la carga de imagen');
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error al subir la imagen.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      setErrorMsg('Por favor completa todos los campos requeridos (*).');
      return;
    }

    setSaving(true);
    setErrorMsg('');

    const payload = {
      name,
      description: description || undefined,
      image_url: imageUrl || undefined,
    };

    try {
      const res = await updateCategory(category.id, payload);

      if (res.success) {
        onSuccess();
      } else {
        throw new Error(res.error);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error al guardar la categoría.');
    } finally {
      setSaving(false);
    }
  };

  const previewImage = getCloudinaryUrl(imageUrl, 'card');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in font-sans">
      <div
        className="w-full max-w-lg bg-[#171314] border border-white/10 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-white/5 flex items-center justify-between shrink-0">
          <h3 className="font-display text-lg font-bold text-white">
            Editar Imagen de Categoría: <span className="text-brand">{category.name}</span>
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-neutral-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {errorMsg && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start space-x-3 text-xs text-red-400 font-sans">
              <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Name (readonly since they only want to change image/description to avoid slug breakage unless necessary) */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider block">
              Nombre de la Categoría *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Vacuno"
              className="w-full px-4 py-2.5 bg-neutral-950 border border-white/10 hover:border-white/20 focus:border-brand rounded-xl text-sm text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-brand transition-all"
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider block">
              Descripción de la Categoría
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalla de qué trata esta categoría..."
              className="w-full px-4 py-2.5 bg-neutral-950 border border-white/10 hover:border-white/20 focus:border-brand rounded-xl text-sm text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-brand transition-all resize-none"
            />
          </div>

          {/* Image Upload Area */}
          <div className="space-y-3">
            <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider block">
              Imagen de la Categoría
            </label>

            <div className="flex flex-col sm:flex-row items-center gap-4">
              {/* Image Preview Box */}
              <div className="relative h-28 w-44 rounded-xl overflow-hidden bg-neutral-950 border border-white/10 shrink-0 flex items-center justify-center">
                {imageUrl ? (
                  <Image
                    src={previewImage}
                    alt="Previsualización de Categoría"
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                ) : (
                  <ImageIcon className="h-8 w-8 text-neutral-600" />
                )}
              </div>

              {/* Upload Drop Zone */}
              <div className="flex-1 w-full relative">
                <label className="flex flex-col items-center justify-center border border-dashed border-white/15 hover:border-brand/50 rounded-xl p-4 bg-neutral-950/60 hover:bg-neutral-950 cursor-pointer transition-colors duration-300 group min-h-28">
                  <div className="flex flex-col items-center justify-center space-y-1 text-center font-sans">
                    {uploading ? (
                      <div className="flex flex-col items-center space-y-2">
                        <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-brand"></div>
                        <span className="text-[10px] text-neutral-400">Subiendo a Cloudinary...</span>
                      </div>
                    ) : (
                      <>
                        <Upload className="h-5 w-5 text-neutral-500 group-hover:text-brand transition-colors" />
                        <span className="text-xs font-medium text-neutral-300 group-hover:text-white transition-colors">
                          Seleccionar Imagen
                        </span>
                        <span className="text-[9px] text-neutral-500">
                          PNG, JPG, JPEG (Max. 10MB)
                        </span>
                      </>
                    )}
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploading}
                    className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed"
                  />
                </label>
              </div>
            </div>

            {/* Direct URL input fallback */}
            <div className="space-y-1">
              <span className="text-[10px] text-neutral-500 font-sans">O ingresa la ID de Cloudinary o URL externa directamente:</span>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Ej. sarcarnico/categories/vacuno o https://images.unsplash.com/photo-..."
                className="w-full px-3 py-2 bg-neutral-950/80 border border-white/10 hover:border-white/15 focus:border-brand rounded-lg text-xs text-white placeholder-neutral-600 focus:outline-none focus:ring-1 focus:ring-brand transition-all"
              />
            </div>
          </div>
        </form>

        {/* Footer actions */}
        <div className="px-6 py-4 border-t border-white/5 bg-[#0e0b0c]/80 flex justify-end space-x-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-neutral-900 hover:bg-neutral-800 border border-white/10 rounded-xl text-xs font-semibold text-neutral-400 hover:text-white transition-colors cursor-pointer"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving || uploading}
            className="px-6 py-2.5 bg-brand hover:bg-brand-hover disabled:bg-neutral-800 disabled:text-neutral-500 text-white rounded-xl font-semibold shadow-lg hover:shadow-brand/30 transition-all duration-300 flex items-center space-x-2 text-xs cursor-pointer"
          >
            {saving ? (
              <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>Guardar Cambios</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
