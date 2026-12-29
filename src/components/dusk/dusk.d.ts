export type DuskApi = {
  size: () => void
  point: (x: number, y: number) => void
  need: (shot: string) => void
  spots: (shot: string) => [x: number, y: number, under: number][]
  draw: (o: { t: number; dt: number; a: string; b: string; u: number; zone?: number }) => void
  destroy: () => void
}
export const Dusk: (canvas: HTMLCanvasElement, o?: { small?: boolean; calm?: boolean }) => DuskApi
