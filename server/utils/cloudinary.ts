import { v2 as cloudinary, type UploadApiResponse } from 'cloudinary';
import { randomUUID } from 'node:crypto';
import { env, requireServerSecret } from '../config/env.js';

const configureCloudinary = () => {
  cloudinary.config({
    cloud_name: requireServerSecret(env.cloudinaryCloudName, 'CLOUDINARY_CLOUD_NAME'),
    api_key: requireServerSecret(env.cloudinaryApiKey, 'CLOUDINARY_API_KEY'),
    api_secret: requireServerSecret(env.cloudinaryApiSecret, 'CLOUDINARY_API_SECRET'),
    secure: true,
  });
};

export const uploadToCloudinary = (buffer: Buffer, folder: string, resourceType: 'image' | 'raw', extension = '') => {
  configureCloudinary();
  return new Promise<UploadApiResponse>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({
      folder, resource_type: resourceType, public_id: `${randomUUID()}${extension}`,
      overwrite: false, timeout: 60000,
    }, (error, result) => {
      if (error) reject(error);
      else if (result) resolve(result);
      else reject(new Error('Cloudinary returned no upload result.'));
    });
    stream.on('error', reject);
    stream.end(buffer);
  });
};

/**
 * Best-effort removal of an asset that is no longer referenced.
 * Failures are logged, never thrown, so a Cloudinary outage cannot block a delete or update.
 */
export const deleteFromCloudinary = async (publicId: string | null | undefined, resourceType: 'image' | 'raw') => {
  if (!publicId) return;
  try {
    configureCloudinary();
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType, invalidate: true });
  } catch (error) {
    console.error(`Failed to delete Cloudinary asset ${publicId}:`, error);
  }
};
