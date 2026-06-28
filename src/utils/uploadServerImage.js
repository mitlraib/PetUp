import axios from 'axios';
import { getApiBaseUrl, resolveApiAssetUrl } from '@/constants/Network';

export async function uploadImageUri(uri, fallbackName = 'image.jpg') {
  const formData = new FormData();
  const fileName = uri.split('/').pop() || fallbackName;
  const ext = fileName.includes('.') ? fileName.split('.').pop().toLowerCase() : 'jpg';
  const mimeType = ext === 'png' ? 'image/png' : 'image/jpeg';

  formData.append('file', {
    uri,
    name: fileName,
    type: mimeType,
  });

  const uploadRes = await axios.post(`${getApiBaseUrl()}/api/upload`, formData, {
    timeout: 30000,
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  const imageUrl = resolveApiAssetUrl(uploadRes?.data?.data);
  if (!imageUrl) {
    throw new Error('העלאת התמונה נכשלה');
  }
  return imageUrl;
}

export function displayImageUri(rawUrl) {
  if (!rawUrl) return null;
  if (rawUrl.startsWith('file://') || rawUrl.startsWith('content://')) return rawUrl;
  return resolveApiAssetUrl(rawUrl) || rawUrl;
}
