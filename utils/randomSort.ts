import { PhotoMetadata } from '@/types';

export function hashIdWithSeed(id: string, seed: number): number {
  let h = (0x811c9dc5 ^ seed) >>> 0;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

export function comparePhotosByRandomSeed(
  a: PhotoMetadata,
  b: PhotoMetadata,
  seed: number,
): number {
  const ka = hashIdWithSeed(a.id, seed);
  const kb = hashIdWithSeed(b.id, seed);
  if (ka === kb) return a.id < b.id ? -1 : 1;
  return ka - kb;
}

export function sortPhotosRandom(
  photos: PhotoMetadata[],
  seed: number,
  direction: 'asc' | 'desc' = 'desc',
): PhotoMetadata[] {
  const sorted = photos.slice().sort((a, b) => comparePhotosByRandomSeed(a, b, seed));
  return direction === 'desc' ? sorted.reverse() : sorted;
}
