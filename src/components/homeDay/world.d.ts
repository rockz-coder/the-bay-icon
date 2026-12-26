export type ViewKind = 'sea' | 'partial-sea' | 'hill' | 'city'
export type WorldApi = {
  size: () => void
  point: (x: number, y: number) => void
  wish: () => void
  view: (kind: ViewKind) => void
  draw: (o: { time: number; dt: number; hour: number; v: number; mine: number }) => void
  destroy: () => void
}
export const World: (canvas: HTMLCanvasElement, o?: { small?: boolean; calm?: boolean }) => WorldApi
