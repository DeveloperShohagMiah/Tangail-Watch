import { v2 as cloudinary } from 'cloudinary';
import { config, isCloudinaryConfigured } from './env.js';

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: config.cloudinary.cloudName,
    api_key: config.cloudinary.apiKey,
    api_secret: config.cloudinary.apiSecret,
    secure: true,
  });
}

/**
 * Upload a buffer to Cloudinary. Throws a descriptive error when the service
 * is not configured so callers can return a clear, honest API response.
 */
export async function uploadImageBuffer(buffer, folder = 'tangail-watch/reports') {
  if (!isCloudinaryConfigured) {
    const error = new Error('Image uploads are unavailable: Cloudinary is not configured on the server.');
    error.code = 'UPLOAD_NOT_CONFIGURED';
    error.statusCode = 503;
    throw error;
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image', transformation: { width: 1600, height: 1600, crop: 'limit' } },
      (err, result) => {
        if (err) return reject(err);
        resolve({ url: result.secure_url, publicId: result.public_id });
      },
    );
    stream.end(buffer);
  });
}

export async function deleteImage(publicId) {
  if (!isCloudinaryConfigured || !publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch {
    // Best-effort cleanup — never fail a request because a remote cleanup failed.
  }
}

export { cloudinary, isCloudinaryConfigured };
