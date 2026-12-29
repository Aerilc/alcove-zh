import type { CSSProperties } from "react"
import type { AlcoveColor } from "@/types"

/**
 * A drawer's colour is the user's choice and it stays. What changed is where it
 * goes: on the glyph, as a tint that adapts to the wallpaper, rather than on
 * the whole tile. Six hues on the OKLCH wheel, named for what the user picked.
 *
 * Use with `tintStyle(color)` on the element and the `tint` / `tint-bg` /
 * `tint-dot` utilities from index.css, which read `--h` and pick a lightness
 * that reads on the current surface.
 */
export const ALCOVE_COLOR_STYLES: Record<
  AlcoveColor,
  { hue: number; label: string }
> = {
  sky: { hue: 240, label: "天蓝" },
  violet: { hue: 295, label: "紫罗兰" },
  amber: { hue: 75, label: "琥珀" },
  emerald: { hue: 160, label: "翡翠绿" },
  rose: { hue: 5, label: "玫瑰红" },
  slate: { hue: 250, label: "石板灰" },
}

/** Inline style that sets the hue the tint utilities read. */
export function tintStyle(color: AlcoveColor): CSSProperties {
  const hue = ALCOVE_COLOR_STYLES[color].hue
  // Slate is the one that should not read as a colour at all.
  return color === "slate"
    ? ({ "--h": hue, "--tint-c": "0.02" } as CSSProperties)
    : ({ "--h": hue } as CSSProperties)
}
