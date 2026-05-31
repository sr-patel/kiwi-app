const SERVER_PREVIEW_EXTENSIONS = new Set(['jxl', 'heic', 'heif']);

export function needsServerPreview(ext: string): boolean {
  const normalized = ext.toLowerCase().replace(/^\./, '');
  return SERVER_PREVIEW_EXTENSIONS.has(normalized);
}

export const AUDIO_EXTENSIONS = new Set(['mp3', 'wav', 'flac', 'aac', 'ogg', 'm4a']);
export const VIDEO_EXTENSIONS = new Set(['mp4', 'avi', 'mov', 'mkv', 'webm']);
export const IMAGE_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'tiff', 'svg']);

export function isAudio(ext: string): boolean {
  return AUDIO_EXTENSIONS.has(ext.toLowerCase().replace(/^\./, ''));
}

export function isVideo(ext: string): boolean {
  return VIDEO_EXTENSIONS.has(ext.toLowerCase().replace(/^\./, ''));
}

export function isImage(ext: string): boolean {
  return IMAGE_EXTENSIONS.has(ext.toLowerCase().replace(/^\./, '')) || needsServerPreview(ext);
}
