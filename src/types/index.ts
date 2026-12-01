export type ThemeId = 'original' | 'inverted' | 'sepia' | 'dim'
export type PageTone = 'light' | 'dark' | 'mixed'
export type Zoom = number | 'fit'
export interface Size { w: number; h: number }
export interface JumpRequest { page: number; id: number }
