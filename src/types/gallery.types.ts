export interface GalleryItem {
  img: string;
  title: string;
  desc: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  items: GalleryItem[];
}
