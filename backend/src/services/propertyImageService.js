import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { v4 as uuidv4 } from 'uuid';
import config from '../config/env.js';

const serviceDirectory = path.dirname(fileURLToPath(import.meta.url));
export const propertyImageDirectory = path.resolve(serviceDirectory, '../../data/property-images');
const imageUrlPrefix = `${config.publicApiUrl}/uploads/property-images/`;
const fileNamePattern = /^[0-9a-f-]{36}\.(?:jpg|png|webp)$/i;

function invalidImage(message) {
  const error = new Error(message);
  error.statusCode = 400;
  error.code = 'INVALID_PROPERTY_IMAGE';
  error.isOperational = true;
  return error;
}

function getImageType(buffer) {
  if (
    buffer.length >= 8
    && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  ) {
    return { extension: 'png', mimeType: 'image/png' };
  }
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { extension: 'jpg', mimeType: 'image/jpeg' };
  }
  if (
    buffer.length >= 12
    && buffer.toString('ascii', 0, 4) === 'RIFF'
    && buffer.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return { extension: 'webp', mimeType: 'image/webp' };
  }
  throw invalidImage('Each property photo must be a valid JPEG, PNG, or WebP image.');
}

export class PropertyImageService {
  static async storeMany(files = []) {
    const storedUrls = [];

    try {
      await fs.mkdir(propertyImageDirectory, { recursive: true });

      for (const file of files) {
        if (!file?.buffer || !Buffer.isBuffer(file.buffer)) {
          throw invalidImage('A property photo could not be read.');
        }
        const imageType = getImageType(file.buffer);
        if (file.mimetype !== imageType.mimeType) {
          throw invalidImage('The uploaded photo type does not match its file contents.');
        }

        const filename = `${uuidv4()}.${imageType.extension}`;
        await fs.writeFile(path.join(propertyImageDirectory, filename), file.buffer, { flag: 'wx' });
        storedUrls.push(`${imageUrlPrefix}${filename}`);
      }

      return storedUrls;
    } catch (error) {
      await this.removeMany(storedUrls);
      throw error;
    }
  }

  static async removeMany(urls = []) {
    for (const url of urls) {
      if (typeof url !== 'string' || !url.startsWith(imageUrlPrefix)) continue;
      const filename = url.slice(imageUrlPrefix.length);
      if (!fileNamePattern.test(filename)) continue;
      try {
        await fs.unlink(path.join(propertyImageDirectory, filename));
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
      }
    }
  }
}

export default PropertyImageService;
