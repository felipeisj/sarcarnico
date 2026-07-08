/**
 * Cloudinary image URL helper with optimized presets
 * Ensures consistent image optimization across the app
 */

export const imagePresets = {
  thumbnail: 'c_fill,g_auto,w_400,h_300,q_auto,f_auto',
  card: 'c_fill,g_auto,w_600,h_450,q_auto,f_auto',
  hero: 'c_fill,g_auto,w_1200,h_900,q_auto,f_auto',
  gallery: 'c_fill,g_auto,w_200,h_150,q_auto,f_auto',
  adminThumb: 'c_fill,g_auto,w_100,h_100,q_auto,f_auto',
};

export function getCloudinaryUrl(publicId: string, preset: keyof typeof imagePresets = 'card') {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

  if (!publicId) {
    return 'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=600&auto=format&fit=crop'; // Default placeholder image
  }

  // If it's already an absolute HTTP/HTTPS URL, return it directly
  if (publicId.startsWith('http')) {
    return publicId;
  }

  if (!cloudName) {
    // If not configured, return a default placeholder
    return `https://res.cloudinary.com/demo/image/upload/${imagePresets[preset]}/sample.jpg`;
  }

  const transform = imagePresets[preset];
  return `https://res.cloudinary.com/${cloudName}/image/upload/${transform}/${publicId}`;
}
