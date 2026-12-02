'use client'
import { type RowLabelProps, useRowLabel } from '@payloadcms/ui'

/* Bay Icon: "Room 1204 · Floor 12 · Available" in the Rooms list of a room type. */
type Unit = { code?: string; floor?: number; status?: string }

const STATUS: Record<string, string> = { available: 'Available', reserved: 'Reserved', sold: 'Sold' }

export const UnitRowLabel: React.FC<RowLabelProps> = () => {
  const { data, rowNumber } = useRowLabel<Unit>()
  if (!data?.code) return <div>Room {rowNumber !== undefined ? rowNumber + 1 : ''}</div>
  return (
    <div>
      Room {data.code}
      {data.floor !== undefined && data.floor !== null ? ` · Floor ${data.floor}` : ''}
      {data.status ? ` · ${STATUS[data.status] || data.status}` : ''}
    </div>
  )
}
