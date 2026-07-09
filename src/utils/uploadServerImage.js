import axios from 'axios';
import {
  extractUploadAssetPath,
  getApiBaseUrl,
  getHostedApiBaseUrl,
  resolveApiAssetUrl,
} from '@/constants/Network';

export async function uploadImageUri(uri, fallbackName = 'image.jpg', options = {}) {
  const { usePublicHost = true } = options;
  const uploadBase = (usePublicHost ? getHostedApiBaseUrl() : getApiBaseUrl()).replace(/\/$/, '');

  const formData = new FormData();
  const fileName = uri.split('/').pop() || fallbackName;
  const ext = fileName.includes('.') ? fileName.split('.').pop().toLowerCase() : 'jpg';
  const mimeType = ext === 'png' ? 'image/png' : 'image/jpeg';

  formData.append('file', {
    uri,
    name: fileName,
    type: mimeType,
  });

  const uploadRes = await axios.post(`${uploadBase}/api/upload`, formData, {
    timeout: 45000,
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  const storedPath = extractUploadAssetPath(uploadRes?.data?.data) || uploadRes?.data?.data;
  if (!storedPath) {
    throw new Error('העלאת התמונה נכשלה');
  }
  return storedPath.startsWith('/uploads/') ? storedPath : extractUploadAssetPath(storedPath) || storedPath;
}

export function displayImageUri(rawUrl) {
  if (!rawUrl) return null;
  if (rawUrl.startsWith('file://') || rawUrl.startsWith('content://')) return rawUrl;
  return resolveApiAssetUrl(rawUrl) || rawUrl;
}
