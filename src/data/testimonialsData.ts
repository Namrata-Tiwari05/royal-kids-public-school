export interface Testimonial {
  id: string;
  name: string;
  role: string;
  quote: string;
  avatar?: string;
}

export const TESTIMONIALS: Testimonial[] = [];
