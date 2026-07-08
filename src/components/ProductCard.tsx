'use client';
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { Eye, X, MessageCircle, Zap, Package, CalendarClock } from 'lucide-react';
import { Product } from '@/types';
import { formatPrice, formatShortDate } from '@/lib/utils';
import { getCloudinaryUrl } from '@/lib/cloudinary-helper';
import { buildWhatsAppUrl } from '@/lib/site-config';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [activeImage, setActiveImage] = useState(product.image_url || '');
  const [imageLoading, setImageLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Sync active image and reset loading state when modal is opened or product image changes
  useEffect(() => {
    if (modalOpen) {
      setActiveImage(product.image_url || '');
      setImageLoading(true);
    }
  }, [modalOpen, product.image_url]);

  // Preload secondary images when modal is opened to avoid load delays
  useEffect(() => {
    if (modalOpen) {
      const imagesToPreload = [product.image_url, product.image_url_2, product.image_url_3].filter(Boolean);
      imagesToPreload.forEach((img) => {
        const url = getCloudinaryUrl(img!, 'hero');
        const imageObj = new window.Image();
        imageObj.src = url;
      });
    }
  }, [modalOpen, product.image_url, product.image_url_2, product.image_url_3]);

  const currentPrice = product.offer_price ?? product.price;
  const hasOffer = Boolean(product.offer_price);

  // Calculate discount percentage
  const discountPercentage = hasOffer
    ? Math.round(((product.price - product.offer_price!) / product.price) * 100)
    : 0;

  const imageUrl = getCloudinaryUrl(product.image_url || '', 'card');

  const handleWhatsAppConsult = () => {
    const message = `¡Hola Sarcárnico! Me interesa este producto:\n\n*${product.name}*\nPrecio: ${formatPrice(currentPrice)}`;
    window.open(buildWhatsAppUrl(message), '_blank');
  };

  // Lock body scroll when modal is open to prevent background scrolling bugs
  useEffect(() => {
    if (modalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [modalOpen]);

  return (
    <>
      <div className="group relative glass flex flex-col h-full rounded-2xl overflow-hidden border border-white/5 hover:border-brand/30 hover:shadow-2xl hover:shadow-black/60 transition-all duration-300 hover:-mt-1 hover:mb-1">

        {/* Badges / Image Container */}
        <div className="relative h-64 w-full overflow-hidden bg-neutral-900 shrink-0">

          {/* Badge: Offer */}
          {hasOffer && (
            <span className="absolute top-4 left-4 z-10 bg-ember text-neutral-950 text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-lg">
              -{discountPercentage}% Dto
            </span>
          )}

          {/* Badge: Low stock urgency */}
          {product.low_stock && product.in_stock && (
            <span className="absolute bottom-4 left-4 z-10 bg-brand text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-lg flex items-center space-x-1 animate-pulse-urgent">
              <Zap className="h-3 w-3 fill-white stroke-none" />
              <span>¡Últimas Unidades!</span>
            </span>
          )}

          {/* Badge: Out of Stock */}
          {!product.in_stock && (
            <span className="absolute top-4 right-4 z-10 bg-neutral-950/80 border border-white/10 text-neutral-400 text-[10px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full shadow-md backdrop-blur-sm">
              Agotado
            </span>
          )}

          {/* Featured Ribbon / Badge */}
          {product.featured && product.in_stock && (
            <span className="absolute top-4 right-4 z-10 bg-white/90 text-neutral-950 text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-lg">
              Destacado
            </span>
          )}

          {/* Product Image */}
          <Image
            src={imageUrl}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 scale-100 group-hover:scale-105"
            sizes="(max-w-768px) 100vw, 25vw"
          />

          {/* Image Dark Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#171314]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

          {/* Quick Actions overlay on hover */}
          <div className="absolute inset-0 flex items-center justify-center space-x-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/40 backdrop-blur-[2px]">
            <button
              onClick={() => setModalOpen(true)}
              className="p-3 bg-white/10 hover:bg-brand text-white rounded-full border border-white/10 hover:border-brand shadow-lg transition-all duration-300 scale-90 group-hover:scale-100"
              title="Vista rápida"
            >
              <Eye className="h-4 w-4" />
            </button>
            {product.in_stock && (
              <button
                onClick={handleWhatsAppConsult}
                className="p-3 bg-green-600 hover:bg-green-500 text-white rounded-full shadow-lg transition-all duration-300 scale-90 group-hover:scale-100 hover:shadow-green-950/20"
                title="Consultar por WhatsApp"
              >
                <MessageCircle className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Content Box */}
        <div className="flex-1 p-5 flex flex-col justify-between">
          <div className="space-y-2">
            <h3
              onClick={() => setModalOpen(true)}
              className="font-display text-base font-bold text-white hover:text-brand transition-colors duration-300 line-clamp-1 cursor-pointer"
            >
              {product.name}
            </h3>
            <p className="text-xs text-neutral-400 line-clamp-2 leading-relaxed">
              {product.description || 'Sin descripción disponible.'}
            </p>

            {/* Stock quantity & expiration info */}
            {(product.stock_quantity !== undefined || product.expiration_date) && (
              <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-[11px] text-neutral-400 pt-1">
                {product.stock_quantity !== undefined && (
                  <span className="inline-flex items-center space-x-1">
                    <Package className="h-3 w-3" />
                    <span>Quedan {product.stock_quantity} uds</span>
                  </span>
                )}
                {product.expiration_date && (
                  <span className="inline-flex items-center space-x-1">
                    <CalendarClock className="h-3 w-3" />
                    <span>Vence {formatShortDate(product.expiration_date)}</span>
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="flex items-end justify-between mt-5 pt-4 border-t border-white/5 gap-3">
            <div>
              <div className="flex items-baseline space-x-2">
                <span className="text-base font-bold text-brand tracking-wide">
                  {formatPrice(currentPrice)}
                </span>
                {hasOffer && (
                  <span className="text-xs text-neutral-500 line-through">
                    {formatPrice(product.price)}
                  </span>
                )}
              </div>
              <span className="text-[10px] text-neutral-400 block mt-0.5">Precio detalle</span>
              {product.wholesale_price && (
                <span className="text-[10px] text-neutral-300 block mt-1">
                  Por mayor: <strong className="text-white">{formatPrice(product.wholesale_price)}</strong>
                </span>
              )}
            </div>

            {/* Quick WhatsApp Consult Button */}
            {product.in_stock ? (
              <button
                onClick={handleWhatsAppConsult}
                className="py-2 px-4 bg-neutral-900 hover:bg-green-600 text-xs font-semibold text-neutral-300 hover:text-white rounded-full border border-white/10 hover:border-green-600 transition-all duration-300 flex items-center space-x-1.5 shadow-md active:scale-95 shrink-0"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>Consultar</span>
              </button>
            ) : (
              <span className="text-neutral-500 text-xs font-medium uppercase tracking-wider border border-white/5 bg-white/2 rounded-full py-1.5 px-3">
                Agotado
              </span>
            )}
          </div>
        </div>

      </div>

      {/* Quick View Modal */}
      {mounted && modalOpen && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md transition-all duration-300 animate-fade-in font-sans"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="relative w-full max-w-3xl bg-[#171314] border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row transition-all duration-300 transform scale-100 max-h-[90vh] md:h-[480px]"
            onClick={(e) => e.stopPropagation()} // Stop closing
          >
            {/* Absolute Close Button - Premium Glass Style */}
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 z-30 p-2 bg-black/40 hover:bg-black/70 backdrop-blur-md text-neutral-300 hover:text-white rounded-full border border-white/10 hover:border-white/20 transition-all cursor-pointer shadow-lg"
              title="Cerrar"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Image Section */}
            <div className="relative h-64 md:h-full md:w-5/12 overflow-hidden bg-neutral-900 shrink-0 flex items-center justify-center">
              {/* Main Image with Loading Blur Transition */}
              <img
                src={getCloudinaryUrl(activeImage, 'hero')}
                alt={product.name}
                onLoad={() => setImageLoading(false)}
                className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-out ${
                  imageLoading ? 'blur-md opacity-60 scale-95' : 'blur-0 opacity-100 scale-100'
                }`}
              />

              {/* Minimalist Spinner Overlay */}
              {imageLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-[2px] transition-opacity duration-300 z-10">
                  <div className="animate-spin rounded-full h-7 w-7 border-2 border-t-brand border-r-transparent border-b-transparent border-l-transparent"></div>
                </div>
              )}

              {/* Offer Badge inside Modal */}
              {hasOffer && (
                <span className="absolute top-4 left-4 z-10 bg-ember text-neutral-950 text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-lg">
                  -{discountPercentage}% Dto
                </span>
              )}

              {/* Thumbnail Selector Bar (Only if multiple images exist) */}
              {(product.image_url_2 || product.image_url_3) && (
                <div className="absolute bottom-4 left-0 right-0 z-20 flex justify-center space-x-2 px-4">
                  {[product.image_url, product.image_url_2, product.image_url_3]
                    .filter(Boolean)
                    .map((img, index) => {
                      const isSelected = activeImage === img;
                      return (
                        <button
                          key={index}
                          onClick={() => {
                            if (activeImage !== img) {
                              setImageLoading(true);
                              setActiveImage(img!);
                            }
                          }}
                          className={`relative h-10 w-10 rounded-lg overflow-hidden border transition-all cursor-pointer shadow-md ${
                            isSelected ? 'border-brand scale-105 shadow-brand/25' : 'border-white/10 opacity-70 hover:opacity-100 hover:scale-102 bg-black/40'
                          }`}
                        >
                          <img
                            src={getCloudinaryUrl(img!, 'thumbnail')}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        </button>
                      );
                    })}
                </div>
              )}
            </div>

            {/* Content Section */}
            <div className="p-8 md:w-7/12 flex flex-col justify-between overflow-y-auto md:overflow-visible space-y-5">

              {/* Header Details */}
              <div className="space-y-4 pr-6">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-white leading-tight">
                  {product.name}
                </h3>

                <div className="flex items-baseline space-x-3.5">
                  <span className="text-xl font-bold text-brand tracking-wide">
                    {formatPrice(currentPrice)}
                  </span>
                  {hasOffer && (
                    <span className="text-sm text-neutral-500 line-through">
                      {formatPrice(product.price)}
                    </span>
                  )}
                </div>
                {product.wholesale_price && (
                  <p className="text-xs text-neutral-400">
                    Precio por mayor: <strong className="text-white">{formatPrice(product.wholesale_price)}</strong>
                  </p>
                )}

                {(product.stock_quantity !== undefined || product.expiration_date) && (
                  <div className="flex items-center flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-400">
                    {product.stock_quantity !== undefined && (
                      <span className="inline-flex items-center space-x-1.5">
                        <Package className="h-3.5 w-3.5" />
                        <span>Quedan {product.stock_quantity} unidades</span>
                      </span>
                    )}
                    {product.expiration_date && (
                      <span className="inline-flex items-center space-x-1.5">
                        <CalendarClock className="h-3.5 w-3.5" />
                        <span>Vence {formatShortDate(product.expiration_date)}</span>
                      </span>
                    )}
                  </div>
                )}

                <div className="border-t border-white/5 pt-4">
                  <h4 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Descripción del Producto</h4>
                  <p className="text-sm text-neutral-300 mt-2 leading-relaxed md:max-h-40 overflow-y-auto pr-1">
                    {product.description || 'Producto fresco, ideal para aprovechar mientras dure el stock.'}
                  </p>
                </div>
              </div>

              {/* Action Box */}
              <div className="border-t border-white/5 pt-5 flex flex-col space-y-3.5">
                <div className="flex items-center space-x-2 text-xs text-neutral-400">
                  {product.in_stock ? (
                    <span className="flex h-2 w-2 rounded-full bg-green-500" />
                  ) : (
                    <span className="flex h-2 w-2 rounded-full bg-red-500" />
                  )}
                  <span>
                    {product.in_stock
                      ? (product.low_stock ? '¡Últimas unidades disponibles!' : 'Disponible ahora')
                      : 'Agotado temporalmente'}
                  </span>
                </div>

                {product.in_stock ? (
                  <button
                    onClick={() => {
                      handleWhatsAppConsult();
                      setModalOpen(false);
                    }}
                    className="w-full py-3.5 bg-green-600 hover:bg-green-500 text-white rounded-full flex items-center justify-center space-x-2 font-semibold shadow-lg hover:shadow-green-950/20 transition-all duration-300 transform active:scale-95 cursor-pointer"
                  >
                    <MessageCircle className="h-4.5 w-4.5" />
                    <span>Consultar por WhatsApp</span>
                  </button>
                ) : (
                  <button
                    disabled
                    className="w-full py-3.5 bg-neutral-900 border border-white/5 text-neutral-500 rounded-full flex items-center justify-center space-x-2 font-semibold cursor-not-allowed"
                  >
                    <span>Sin Stock disponible</span>
                  </button>
                )}
              </div>

            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
