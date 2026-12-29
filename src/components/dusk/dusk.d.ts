export type DuskApi = {
  size: () => void
  point: (x: number, y: number) => void
  need: (shot: string) => void
  spots: (shot: string) => [x: number, y: number, under: number][]
  rings: (keys: string[]) => [x: number, y: number, seen: boolean, named: boolean][]
  mark: () => [x: number, y: number, floor: number, on: boolean] | null
  draw: (o: { t: number; dt: number; a: string; b: string; u: number; zone?: number; hero?: import('./stage').Stage | null }) => void
  destroy: () => void
}
export const Dusk: (canvas: HTMLCanvasElement, o?: { small?: boolean; calm?: boolean }) => DuskApi
