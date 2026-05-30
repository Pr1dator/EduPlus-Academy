import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import path from 'path';

if (!process.env.CLOUDINARY_URL) {
  console.warn('⚠️ CLOUDINARY_URL is not set in environment variables');
}

export interface UploadOptions {
  folder?: string;
  publicId?: string;
  resourceType?: 'image' | 'video' | 'raw' | 'auto';
}

/**
 * Uploads a local file to Cloudinary and deletes the local file afterward
 * @param filePath Path to the local file to upload
 * @param options Upload options
 * @returns The secure URL of the uploaded file on Cloudinary
 */
export async function uploadToCloudinary(
  filePath: string,
  options: UploadOptions = {}
): Promise<string> {
  try {
    const resolvedPath = path.resolve(filePath);
    if (!fs.existsSync(resolvedPath)) {
      throw new Error(`File not found at: ${resolvedPath}`);
    }

    const folder = options.folder || 'eduplus/general';
    const resourceType = options.resourceType || 'auto';

    const result = await cloudinary.uploader.upload(resolvedPath, {
      folder,
      resource_type: resourceType,
      public_id: options.publicId,
    });

    // Delete the local file after a successful upload
    try {
      fs.unlinkSync(resolvedPath);
    } catch (cleanupError) {
      console.error(`Error deleting temp file ${resolvedPath}:`, cleanupError);
    }

    return result.secure_url;
  } catch (error) {
    // Attempt to delete local file on failure as well to prevent temp file clutter
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (cleanupError) {
      console.error(`Error deleting temp file ${filePath} after upload failure:`, cleanupError);
    }
    throw error;
  }
}

/**
 * Deletes a resource from Cloudinary
 * @param publicId The public ID of the resource (e.g. 'eduplus/general/xyz')
 * @param resourceType The type of the resource
 */
export async function deleteFromCloudinary(
  publicId: string,
  resourceType: 'image' | 'video' | 'raw' | 'auto' = 'auto'
): Promise<any> {
  try {
    return await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });
  } catch (error) {
    console.error(`Failed to delete resource ${publicId} from Cloudinary:`, error);
    throw error;
  }
}

/**
 * Extract public ID from a Cloudinary URL
 * Useful if we want to delete an existing file when replacing/deleting it
 * @param url Cloudinary URL
 */
export function getPublicIdFromUrl(url: string): string | null {
  try {
    if (!url || !url.includes('res.cloudinary.com')) return null;
    
    // Cloudinary URL format: https://res.cloudinary.com/<cloud_name>/<resource_type>/upload/v<version>/<folder>/<public_id>.<extension>
    const parts = url.split('/upload/');
    if (parts.length < 2) return null;
    
    const pathAfterUpload = parts[1];
    // Remove version segment (e.g. v123456789/) if present
    const cleanPath = pathAfterUpload.replace(/^v\d+\//, '');
    
    // Remove the extension at the end
    const lastDotIndex = cleanPath.lastIndexOf('.');
    if (lastDotIndex === -1) return cleanPath;
    
    return cleanPath.substring(0, lastDotIndex);
  } catch (error) {
    console.error('Error parsing Cloudinary URL:', error);
    return null;
  }
}
