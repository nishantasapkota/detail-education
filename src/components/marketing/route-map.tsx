"use client"

import { useId, useState } from "react"

import { MAP_DESTINATIONS, MAP_HUB, MAP_VIEWBOX } from "@/config/marketing"
import { cn } from "@/lib/utils"

const GOLD = "#E39D48"

/** Cropped generously around all 11 routes so the map fills the hero at large scale without clipping. */
const VIEW = { x: 18, y: 4, w: 120, h: 57 }

/** A gentle arc from Kathmandu to the destination, bowed upward like a flight path. */
function arc(x: number, y: number) {
  const mx = (MAP_HUB.x + x) / 2
  const my = (MAP_HUB.y + y) / 2
  const lift = Math.hypot(x - MAP_HUB.x, y - MAP_HUB.y) * 0.22
  return `M ${MAP_HUB.x} ${MAP_HUB.y} Q ${mx} ${my - lift} ${x} ${y}`
}

const LABEL = {
  above: (x: number, y: number) => ({ x, y: y - 2.4, anchor: "middle" as const }),
  aboveLeft: (x: number, y: number) => ({ x: x + 1.2, y: y - 2.5, anchor: "end" as const }),
  below: (x: number, y: number) => ({ x, y: y + 3.8, anchor: "middle" as const }),
  left: (x: number, y: number) => ({ x: x - 2.1, y: y + 0.65, anchor: "end" as const }),
  right: (x: number, y: number) => ({ x: x + 2.1, y: y + 0.65, anchor: "start" as const }),
}

/**
 * World map with flight routes from Kathmandu. Each city sits at its real
 * position; hovering or focusing one lights its route and shows a tip.
 */
export function RouteMap() {
  const [active, setActive] = useState<string | null>(null)
  const id = useId().replace(/:/g, "")
  const glowId = `hub-glow-${id}`
  const activeDest = MAP_DESTINATIONS.find((d) => d.id === active) ?? null

  return (
    <svg
      viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
      fill="none"
      className="w-full max-w-none origin-center overflow-visible select-none"
      role="img"
      aria-label={`Routes from Kathmandu to ${MAP_DESTINATIONS.map((d) => d.name).join(", ")}`}
    >
      <defs>
        <radialGradient id={glowId}>
          <stop offset="0%" stopColor={GOLD} stopOpacity="0.22" />
          <stop offset="100%" stopColor={GOLD} stopOpacity="0" />
        </radialGradient>
      </defs>

      <image href="/images/world-lines.svg" x="0" y="0" width={MAP_VIEWBOX.width} height={MAP_VIEWBOX.height} opacity="0.9" />

      {/* Soft halo around Kathmandu */}
      <circle cx={MAP_HUB.x} cy={MAP_HUB.y} r={16} fill={`url(#${glowId})`} />

      {MAP_DESTINATIONS.map((d) => {
        const on = active === d.id
        return (
          <path
            key={d.id}
            d={arc(d.x, d.y)}
            stroke={on ? "#FFD285" : GOLD}
            strokeWidth={on ? 0.48 : 0.24}
            opacity={on ? 1 : active ? 0.28 : 0.68}
            strokeDasharray="1.2 1.4"
            strokeLinecap="round"
            className="animate-flight-route transition-all duration-300 [animation-duration:3s] motion-reduce:animate-none"
          />
        )
      })}

      {/* Kathmandu hub */}
      <circle cx={MAP_HUB.x} cy={MAP_HUB.y} r={2.2} fill={GOLD} className="origin-center animate-hub-beacon [transform-box:fill-box] motion-reduce:animate-none" />
      <circle cx={MAP_HUB.x} cy={MAP_HUB.y} r={2.2} fill={GOLD} className="origin-center animate-hub-beacon [animation-delay:1.3s] [transform-box:fill-box] motion-reduce:animate-none" />
      <circle cx={MAP_HUB.x} cy={MAP_HUB.y} r={1.85} fill={GOLD} fillOpacity={0.35} />
      <circle cx={MAP_HUB.x} cy={MAP_HUB.y} r={0.95} fill={GOLD} />
      <circle cx={MAP_HUB.x} cy={MAP_HUB.y} r={0.38} fill="#FFFFFF" />
      <text x={MAP_HUB.x + 2.4} y={MAP_HUB.y + 0.9} fill="#FFFFFF" fontSize={2.6} fontWeight={700}>
        {MAP_HUB.name}
      </text>

      {MAP_DESTINATIONS.map((d) => {
        const on = active === d.id
        const label = LABEL[d.label](d.x, d.y)
        return (
          <g
            key={d.id}
            tabIndex={0}
            role="button"
            aria-label={`${d.name}: ${d.tip}`}
            className="cursor-pointer outline-none"
            onMouseEnter={() => setActive(d.id)}
            onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(d.id)}
            onBlur={() => setActive(null)}
          >
            {/* Bigger invisible hit area */}
            <circle cx={d.x} cy={d.y} r={3.4} fill="transparent" />
            <circle
              cx={d.x}
              cy={d.y}
              r={1.35}
              stroke={GOLD}
              strokeWidth={0.22}
              className="origin-center animate-radar [transform-box:fill-box] motion-reduce:animate-none"
            />
            <circle cx={d.x} cy={d.y} r={1.0} fill={GOLD} opacity={0.45} />
            <circle
              cx={d.x}
              cy={d.y}
              r={on ? 0.8 : 0.55}
              fill={on ? "#FEF08A" : "#FFFFFF"}
              style={on ? { filter: "drop-shadow(0 0 1.2px rgba(227,157,72,0.95))" } : undefined}
              className="transition-all duration-300"
            />
            <text
              x={label.x}
              y={label.y}
              textAnchor={label.anchor}
              fill={on ? "#FFFFFF" : "#E2E8F0"}
              fontSize={2.15}
              fontWeight={on ? 600 : 500}
              className="transition-colors"
            >
              {d.name}
            </text>
          </g>
        )
      })}

      {/* Render active tooltip on top of all pins and labels */}
      {activeDest && (() => {
        const label = LABEL[activeDest.label](activeDest.x, activeDest.y)
        const tipW = activeDest.tip.length * 1.05 + 3.2
        const tipBelow = activeDest.label !== "below" && activeDest.label !== "aboveLeft"
        const tipX = Math.min(Math.max(activeDest.x - tipW / 2, VIEW.x + 0.5), VIEW.x + VIEW.w - tipW - 0.5)
        const tipY = tipBelow ? activeDest.y + 2.3 : label.y - 8.2
        return (
          <g className={cn("pointer-events-none transition-opacity duration-200 opacity-100")}>
            <rect x={tipX} y={tipY} width={tipW} height={4.2} rx={0.8} fill="#081D17" opacity={0.96} stroke={GOLD} strokeWidth={0.18} />
            <text x={tipX + tipW / 2} y={tipY + 2.85} textAnchor="middle" fill={GOLD} fontSize={1.85} fontWeight={600}>
              {activeDest.tip}
            </text>
          </g>
        )
      })()}
    </svg>
  )
}
