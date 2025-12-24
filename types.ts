export interface Book {
  title: string;
  author: string;
  description: string;
  tags: string[];
  color: string; // Hex color for the theme
  coverPrompt: string; // Used to generate or simulate a cover
}

export enum SwipeDirection {
  NONE,
  LEFT,
  RIGHT
}
