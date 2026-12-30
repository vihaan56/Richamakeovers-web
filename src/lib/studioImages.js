export function imageDescriptionError(alt) {
  if (!alt?.trim()) return 'Add alt text describing the image.';
  if (/\.(jpe?g|png|gif|webp|avif|heic)$/i.test(alt.trim()) || /^(img|dsc|photo)[ _-]*\d+$/i.test(alt.trim())) {
    return 'Describe what the image shows instead of using the file name.';
  }
  return '';
}

export async function checkImage(url) {
  const image = new Image();
  image.src = url;
  try {
    await image.decode();
  } catch {
    throw new Error('Image could not be opened. Check the link or upload another photo.');
  }
  return image;
}

export async function uploadImage(file, folder, apiFetch) {
  if (!file || !file.type.startsWith('image/') || file.size > 12 * 1024 * 1024) {
    throw new Error('Choose an image up to 12 MB.');
  }
  const local = URL.createObjectURL(file);
  let blob = file;
  try {
    const image = await checkImage(local);
    const longest = Math.max(image.naturalWidth, image.naturalHeight);
    if (file.type !== 'image/gif' && (longest > 1920 || file.size > 500 * 1024 || !/^image\/(jpeg|png|webp|avif)$/.test(file.type))) {
      const canvas = document.createElement('canvas');
      for (const limit of [1920, 1440, 1080]) {
        const scale = Math.min(1, limit / longest);
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', 0.86));
        if (blob && blob.size <= 1500 * 1024) break;
      }
    }
  } finally {
    URL.revokeObjectURL(local);
  }
  if (!blob || blob.size > 1500 * 1024) throw new Error('Please choose a smaller photo.');
  const body = new FormData();
  body.append('folder', folder);
  body.append('image', blob, 'studio-image');
  const { assetUrl } = await apiFetch('/api/admin/upload-image', { method: 'POST', body });
  if (!assetUrl) throw new Error('No image was returned. Try uploading again.');
  await checkImage(assetUrl);
  return assetUrl;
}
