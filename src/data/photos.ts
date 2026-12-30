export interface PhotoMeta {
  title?: string;
  description?: string;
}

/**
 * Optional metadata for photos in `public/images/photography/`.
 * Key each entry by its exact filename. Photos listed here appear first
 * in this order; any other images in the folder still appear automatically.
 */
export const PHOTO_META: Record<string, PhotoMeta> = {
  'chicago-subway-liminal.png': {
    title: 'Chicago Underground Subway Entrance',
    description: 'A liminal shot from my A6700 showing the Washington St. underground L entrance.',
  },
};
