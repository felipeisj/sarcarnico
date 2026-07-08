/**
 * Central place for business contact info so it only needs to be updated once
 * (via env vars) instead of hunting through every component.
 */

export const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '56900000000';
export const STORE_ADDRESS = process.env.NEXT_PUBLIC_STORE_ADDRESS || 'Dirección pendiente de configurar';
export const STORE_HOURS = process.env.NEXT_PUBLIC_STORE_HOURS || 'Lun - Sáb: 10:00 - 20:00';

// Coordinates are optional but preferred: they pin the exact spot on the map
// instead of relying on Google/Waze to geocode the address text correctly.
const STORE_LAT = process.env.NEXT_PUBLIC_STORE_LAT;
const STORE_LNG = process.env.NEXT_PUBLIC_STORE_LNG;
const hasCoords = Boolean(STORE_LAT && STORE_LNG);

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function buildGoogleMapsDirectionsUrl(): string {
  const destination = hasCoords ? `${STORE_LAT},${STORE_LNG}` : STORE_ADDRESS;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}

export function buildWazeUrl(): string {
  if (hasCoords) {
    return `https://waze.com/ul?ll=${STORE_LAT},${STORE_LNG}&navigate=yes`;
  }
  return `https://waze.com/ul?q=${encodeURIComponent(STORE_ADDRESS)}&navigate=yes`;
}

export function buildGoogleMapsEmbedUrl(): string {
  const query = hasCoords ? `${STORE_LAT},${STORE_LNG}` : STORE_ADDRESS;
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=17&output=embed`;
}
