import { PhotoMetadata } from '@/types';

const MIN_HEIGHT = 80;

export const GRID_PADDING = 8;
export const GRID_GAP = 8;

export function getPhotoCardHeight(photo: PhotoMetadata, columnWidth: number): number {
  const { width, height } = photo;
  if (Number.isFinite(width) && Number.isFinite(height) && width > 0 && height > 0) {
    return Math.max(MIN_HEIGHT, columnWidth * (height / width));
  }
  return columnWidth;
}

export function getColumnWidth(screenWidth: number, columns: number): number {
  return getColumnSlotWidth(screenWidth, columns) - GRID_GAP;
}

export function getColumnSlotWidth(screenWidth: number, columns: number): number {
  const innerWidth = screenWidth - GRID_PADDING * 2;
  return innerWidth / Math.max(1, columns);
}

export function getGridItemHeight(photo: PhotoMetadata, columnWidth: number): number {
  return getPhotoCardHeight(photo, columnWidth) + GRID_GAP;
}

export type SortFieldOption = 'date' | 'name' | 'size' | 'type' | 'random';

export const SORT_FIELD_OPTIONS: { label: string; value: SortFieldOption }[] = [
  { label: 'Date', value: 'date' },
  { label: 'Name', value: 'name' },
  { label: 'Size', value: 'size' },
  { label: 'Type', value: 'type' },
  { label: 'Random', value: 'random' },
];

export function sortFieldToApi(field: SortFieldOption): string {
  switch (field) {
    case 'date':
      return 'mtime';
    case 'name':
      return 'name';
    case 'size':
      return 'size';
    case 'type':
      return 'type';
    case 'random':
      return 'random';
    default:
      return 'mtime';
  }
}
