/**
 * What the visitor does on the first screen: written by HeroStage.tsx, read by the 3D (DuskScene.tsx,
 * dusk.js) in every picture. No React state, so turning the building stays smooth.
 */
export type Stage = {
  /** camera place of the whole building, e.g. "s-hero" */
  cam: string
  /** open ring, e.g. "s-lobby" */
  point: string
  /** what a number shows, e.g. "floors" */
  show: string
  /** lit zone of the city, -1 = all */
  zone: number
  /** turned by hand, in radians; v = speed after letting go */
  yaw: number
  pitch: number
  v: number
  drag: boolean
  /** the light at the mouse: x, y (0 … 1) and strength */
  touch: [number, number, number]
  /** other rings are on the page now */
  fresh: boolean
}
export const stage: Stage = { cam: 's-hero', point: '', show: '', zone: -1, yaw: 0, pitch: 0, v: 0, drag: false, touch: [0, 0, 0], fresh: true }
