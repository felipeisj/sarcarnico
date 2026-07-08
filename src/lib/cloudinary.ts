import { v2 as cloudinary } from 'cloudinary';

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

const isConfigured = Boolean(cloudName && apiKey && apiSecret);

if (isConfigured) {
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
}

// In-memory mock uploader for offline development
const mockCloudinary = {
  uploader: {
    upload_stream: (options: any, callback: (error: any, result: any) => void) => {
      // Simulate file processing and return a fake Unsplash image as public_id
      setTimeout(() => {
        callback(null, {
          public_id: `sarcarnico/mock-upload-${Math.random().toString(36).substr(2, 9)}`,
          secure_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=600&auto=format&fit=crop',
        });
      }, 1000);
      return {
        end: (buffer: Buffer) => {},
      };
    },
  },
  api: {
    resources: async () => {
      return { resources: [] };
    },
  },
};

export default isConfigured ? (cloudinary as any) : mockCloudinary;
export const isCloudinaryMocked = !isConfigured;
