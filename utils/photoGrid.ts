import { PhotoMetadata } from '@/types';

const MIN_HEIGHT = 80;
const MAX_ASPECT_RATIO = 2.5;
const AUTO_COLUMN_WIDTH = 168;
const MAX_AUTO_COLUMNS = 8;

export const GRID_PADDING = 8;
export const GRID_GAP = 8;

export function getPhotoCardHeight(photo: PhotoMetadata, columnWidth: number): number {
  const { width, height } = photo;
  if (Number.isFinite(width) && Number.isFinite(height) && width > 0 && height > 0) {
    return Math.max(
      MIN_HEIGHT,
      Math.min(columnWidth * MAX_ASPECT_RATIO, columnWidth * (height / width)),
    );
  }
  return columnWidth;
}

export function getResolvedColumnCount(
  containerWidth: number,
  preference: number | 'auto',
): number {
  if (preference !== 'auto') {
    return Math.max(1, Math.min(MAX_AUTO_COLUMNS, Math.floor(preference)));
  }

  const availableWidth = Math.max(0, containerWidth - GRID_PADDING * 2);
  return Math.max(
    1,
    Math.min(MAX_AUTO_COLUMNS, Math.floor((availableWidth + GRID_GAP) / AUTO_COLUMN_WIDTH)),
  );
}

export function getColumnWidth(screenWidth: number, columns: number): number {
  return Math.max(24, getColumnSlotWidth(screenWidth, columns) - GRID_GAP);
}

export function getColumnSlotWidth(screenWidth: number, columns: number): number {
  const innerWidth = Math.max(0, screenWidth - GRID_PADDING * 2);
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
