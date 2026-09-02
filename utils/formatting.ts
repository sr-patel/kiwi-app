export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';

  const unit = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const index = Math.min(
    sizes.length - 1,
    Math.floor(Math.log(bytes) / Math.log(unit)),
  );
  const value = bytes / Math.pow(unit, index);

  return `${Number(value.toFixed(index === 0 ? 0 : 1))} ${sizes[index]}`;
}

export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString();
}

export function formatDateTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString();
}

export function getFileType(ext: string): string {
  const typeMap: Record<string, string> = {
    jpg: 'JPEG',
    jpeg: 'JPEG',
    png: 'PNG',
    gif: 'GIF',
    webp: 'WebP',
    avif: 'AVIF',
    jxl: 'JPEG XL',
    heic: 'HEIC',
    heif: 'HEIF',
    bmp: 'BMP',
    tif: 'TIFF',
    tiff: 'TIFF',
    svg: 'SVG',
    mp4: 'MP4',
    avi: 'AVI',
    mov: 'MOV',
    mkv: 'MKV',
    webm: 'WebM',
    mp3: 'MP3',
    wav: 'WAV',
    flac: 'FLAC',
    pdf: 'PDF',
    epub: 'EPUB',
    mobi: 'MOBI',
  };
  const normalized = ext.trim().toLowerCase().replace(/^\./, '');
  return typeMap[normalized] || normalized.toUpperCase() || 'Unknown';
}

export function normalizeServerUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) {
    throw new Error('Enter a server address.');
  }

  const candidate = /^[a-z][a-z\d+.-]*:\/\//i.test(trimmed)
    ? trimmed
    : `http://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error('Enter a valid HTTP or HTTPS server address.');
  }

  if (!['http:', 'https:'].includes(parsed.protocol) || !parsed.hostname) {
    throw new Error('The server address must use HTTP or HTTPS.');
  }

  parsed.hash = '';
  parsed.search = '';
  return parsed.toString().replace(/\/+$/, '');
}
