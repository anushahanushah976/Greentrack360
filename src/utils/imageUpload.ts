export interface ProcessedImage {
  dataUrl: string;
  base64: string;
  mimeType: string;
  fileName: string;
}

function isLikelyImageFile(file: File): boolean {
  if (file.type && file.type.startsWith('image/')) return true;
  return /\.(jpe?g|png|webp|gif|bmp|avif|jfif)$/i.test(file.name);
}

/**
 * Reads an image File, downscales it cleanly (max 900px) and encodes as JPEG
 * so localStorage persistence and AI vision uploads stay fast and reliable.
 */
export function processImageFile(file: File, maxDim = 900): Promise<ProcessedImage> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
    reader.onload = () => {
      const rawDataUrl = reader.result as string;
      const img = new Image();
      img.onerror = () => {
        reject(new Error(`Unsupported image format for "${file.name}". Please upload a JPG, PNG, or WebP photo.`));
      };
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.max(1, Math.round((height * maxDim) / width));
            width = maxDim;
          } else {
            width = Math.max(1, Math.round((width * maxDim) / height));
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not initialize image canvas.'));
          return;
        }
        // Fill white background in case source PNG/WebP has transparency
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const outMime = 'image/jpeg';
        const dataUrl = canvas.toDataURL(outMime, 0.8);
        resolve({
          dataUrl,
          base64: dataUrl.split(',')[1] ?? '',
          mimeType: outMime,
          fileName: file.name,
        });
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export async function processImageFiles(files: FileList | File[]): Promise<ProcessedImage[]> {
  const validFiles = Array.from(files).filter(isLikelyImageFile);
  if (validFiles.length === 0) {
    throw new Error('Please choose a valid JPG, PNG, or WebP photo.');
  }
  return Promise.all(validFiles.map((file) => processImageFile(file)));
}
