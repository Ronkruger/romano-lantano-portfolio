import sharp from 'sharp';

export class InvalidImageError extends Error {
  constructor() {
    super('The uploaded file is not a valid image.');
    this.name = 'InvalidImageError';
  }
}

/** Decode, resize and re-encode an upload as WebP. Throws InvalidImageError if the bytes are not an image. */
export const toOptimizedWebp = async (buffer: Buffer, quality = 80) => {
  try {
    return await sharp(buffer, { limitInputPixels: 40_000_000 })
      .rotate()
      .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality })
      .toBuffer();
  } catch {
    throw new InvalidImageError();
  }
};
