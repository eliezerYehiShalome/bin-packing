import React from 'react'
import type { Placement } from '../types'

function rndColor(seed: number) {
  const h = (seed * 127 + 67) % 360
  return `hsl(${h} 70% 75%)`
}

export default function BinSVG({ width, height, placements }: { width: number; height: number; placements: Placement[] }) {
  const toY = (y: number, h: number) => height - (y + h)
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ border: '1px solid #ccc', background: '#fff' }}>
      <rect x={0} y={0} width={width} height={height} fill="#f8f9fb" stroke="#aaa" />
      {placements.map((p, i) => (
        <g key={i}>

          <rect x={p.x} y={toY(p.y, p.h)} width={p.w} height={p.h} fill={rndColor(i)} stroke="#666" />

          <text x={p.x + 4} y={toY(p.y, p.h) + 14} fontSize={12} fill="#333">{p.typeId}</text>

        </g>

      ))}
    </svg>
  )
}
