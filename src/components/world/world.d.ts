export type ViewKind = 'sea' | 'partial-sea' | 'hill' | 'city'
export type WorldApi = {
  size: () => void
  point: (x: number, y: number) => void
  wish: () => void
  view: (kind: ViewKind) => void
  need: (shot: string) => void
  leap: () => void
  zone: (i: number) => void
  draw: (o: {
    time: number
    dt: number
    hour: number
    a: string
    b: string
    u: number
    mine: number
    grow?: number
    rise?: number
  }) => void
  destroy: () => void
}
export const World: (canvas: HTMLCanvasElement, o?: { small?: boolean; calm?: boolean }) => WorldApi
