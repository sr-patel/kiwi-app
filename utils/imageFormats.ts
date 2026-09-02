// These formats are rendered through the server's full display rendition.
// In particular, native JXL decoders can expose only an embedded low-resolution
// preview while still reporting a successful load.
const SERVER_PREVIEW_EXTENSIONS = new Set(['heic', 'heif', 'jxl']);

export function normalizeExtension(ext: string): string {
  return ext.trim().toLowerCase().replace(/^\./, '');
}

export function needsServerPreview(ext: string): boolean {
  return SERVER_PREVIEW_EXTENSIONS.has(normalizeExtension(ext));
}

export const AUDIO_EXTENSIONS = new Set(['mp3', 'wav', 'flac', 'aac', 'ogg', 'm4a']);
export const VIDEO_EXTENSIONS = new Set(['mp4', 'avi', 'mov', 'mkv', 'webm']);
export const IMAGE_EXTENSIONS = new Set([
  'jpg',
  'jpeg',
  'png',
  'gif',
  'webp',
  'avif',
  'bmp',
  'tif',
  'tiff',
  'svg',
  'jxl',
]);

export function isAudio(ext: string): boolean {
  return AUDIO_EXTENSIONS.has(normalizeExtension(ext));
}

export function isVideo(ext: string): boolean {
  return VIDEO_EXTENSIONS.has(normalizeExtension(ext));
}

export function isImage(ext: string): boolean {
  return IMAGE_EXTENSIONS.has(normalizeExtension(ext)) || needsServerPreview(ext);
}
