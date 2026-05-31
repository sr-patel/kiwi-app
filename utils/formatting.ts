export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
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
    bmp: 'BMP',
    tiff: 'TIFF',
    mp4: 'MP4',
    avi: 'AVI',
    mov: 'MOV',
    mkv: 'MKV',
    mp3: 'MP3',
    wav: 'WAV',
    flac: 'FLAC',
    pdf: 'PDF',
    epub: 'EPUB',
    mobi: 'MOBI',
  };
  return typeMap[ext.toLowerCase()] || ext.toUpperCase();
}

export function normalizeServerUrl(url: string): string {
  const trimmed = url.trim().replace(/\/+$/, '');
  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
    return `http://${trimmed}`;
  }
  return trimmed;
}
