import { hex, type Rgb } from '../../engine/color.ts'

// specs/03-art-direction.md AR-04: the ramps, darkest first, and the single colours.

const ramp = (...colors: string[]): readonly Rgb[] => colors.map(hex)

export const RAMPS = {
  wall: ramp('#16110d', '#2c2119', '#45331f', '#64492c', '#86653d', '#ab8752', '#d2b072'),
  motif: ramp('#1d1510', '#382819', '#563d24', '#7a5733', '#9f7745', '#c79c5d', '#ebc985'),
  wood: ramp('#0d0806', '#1f120b', '#361f12', '#53311b', '#744626', '#985f33', '#bd7d45'),
  gold: ramp('#24160a', '#4c3112', '#7a5219', '#a77925', '#d0a43c', '#f0d070', '#fff3b8'),
  bay: ramp('#120a06', '#2a160b', '#472613', '#68391c', '#8a5028', '#ad6c38'),
  sky: ramp('#3d3a33', '#5c574a', '#7e7660', '#a59977', '#c9b98e', '#e3d3a2'),
  hill: ramp('#1a1d14', '#2b3020', '#41462c', '#5a5d39', '#757447'),
  field: ramp('#2e2513', '#4b3c1c', '#6b5627', '#8c7234', '#ad8f45'),
  skin: ramp('#4a2a1c', '#8a5638', '#b97d58', '#dca47a', '#f2c9a0'),
  shirt: ramp('#3a3730', '#5f5a4e', '#868070', '#aca592', '#d2cbb5', '#efe9d3'),
} as const

export const INK = hex('#0c0907')
export const PARCHMENT = hex('#e8dcc0')
export const DIM_PARCHMENT = hex('#8c7d62')
export const GILT = hex('#f0d070')

// Picks colour i of a ramp; i past either end is clamped.
export function tone(ramp: readonly Rgb[], i: number): Rgb {
  return ramp[Math.max(0, Math.min(ramp.length - 1, i))] ?? INK
}
