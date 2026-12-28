export type PearlApi = {
  size: () => void
  point: (x: number, y: number) => void
  draw: (o: { t: number; dt: number; stage: number; own?: number; lift?: number }) => void
  destroy: () => void
}
export const Pearl: (canvas: HTMLCanvasElement, o?: { small?: boolean; calm?: boolean }) => PearlApi
