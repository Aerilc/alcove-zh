/**
 * Glyph metadata and the "pick a sensible default" logic, split out from
 * alcove-glyphs.tsx so it can be reused from a plain module — `syncDriveDrawers`
 * needs `defaultAlcoveGlyph` and this file has no JSX, so plain `node` can still
 * run it (unlike the .tsx file, which node's type-stripping cannot parse).
 */
import type { LucideIcon } from "lucide-react"
import {
  Archive,
  Bookmark,
  Box,
  Briefcase,
  Camera,
  Code,
  Download,
  FileText,
  Film,
  Folder,
  Gamepad2,
  Globe,
  Heart,
  Image,
  Inbox,
  LayoutGrid,
  Link2,
  Mail,
  Monitor,
  Music,
  Package,
  Palette,
  Star,
  Users,
  Video,
  Wrench,
} from "lucide-react"
import type { Alcove } from "@/types"

export const ALCOVE_GLYPHS = [
  { id: "layout-grid", label: "应用", Icon: LayoutGrid },
  { id: "monitor", label: "电脑", Icon: Monitor },
  { id: "file-text", label: "文档", Icon: FileText },
  { id: "folder", label: "文件夹", Icon: Folder },
  { id: "image", label: "照片", Icon: Image },
  { id: "camera", label: "相机", Icon: Camera },
  { id: "package", label: "软件包", Icon: Package },
  { id: "archive", label: "归档", Icon: Archive },
  { id: "link", label: "快捷方式", Icon: Link2 },
  { id: "briefcase", label: "工作", Icon: Briefcase },
  { id: "inbox", label: "收件箱", Icon: Inbox },
  { id: "download", label: "下载", Icon: Download },
  { id: "gamepad", label: "游戏", Icon: Gamepad2 },
  { id: "music", label: "音乐", Icon: Music },
  { id: "video", label: "视频", Icon: Video },
  { id: "film", label: "电影", Icon: Film },
  { id: "code", label: "代码", Icon: Code },
  { id: "globe", label: "网页", Icon: Globe },
  { id: "mail", label: "邮件", Icon: Mail },
  { id: "users", label: "联系人", Icon: Users },
  { id: "star", label: "收藏", Icon: Star },
  { id: "heart", label: "喜欢", Icon: Heart },
  { id: "bookmark", label: "已保存", Icon: Bookmark },
  { id: "palette", label: "设计", Icon: Palette },
  { id: "wrench", label: "工具", Icon: Wrench },
  { id: "box", label: "杂物", Icon: Box },
] as const

export type AlcoveGlyphId = (typeof ALCOVE_GLYPHS)[number]["id"]

/** Icon lookup by id. Exported for AlcoveGlyphMark; nothing else needs it. */
export const BY_ID = Object.fromEntries(
  ALCOVE_GLYPHS.map((item) => [item.id, item]),
) as Record<AlcoveGlyphId, (typeof ALCOVE_GLYPHS)[number]>

const DEFAULTS: Record<string, AlcoveGlyphId> = {
  inbox: "inbox",
  apps: "layout-grid",
  documents: "file-text",
  photos: "image",
  folders: "folder",
  installers: "package",
  shortcuts: "link",
  "client-a": "briefcase",
}

export function isAlcoveGlyphId(value: string | undefined): value is AlcoveGlyphId {
  return Boolean(value && value in BY_ID)
}

export function defaultAlcoveGlyph(id: string, name: string): AlcoveGlyphId {
  if (DEFAULTS[id]) return DEFAULTS[id]
  const text = `${id} ${name}`.toLowerCase()
  if (/\b(apps?|programs?|software)\b/.test(text)) return "layout-grid"
  if (/\b(documents?|docs?|papers?|pdfs?)\b/.test(text)) return "file-text"
  if (/\b(photos?|pictures?|images?)\b/.test(text)) return "image"
  if (/\b(folders?|directories)\b/.test(text)) return "folder"
  if (/\b(installers?|setups?|packages?|zips?)\b/.test(text)) return "package"
  if (/\b(shortcuts?|links?)\b/.test(text)) return "link"
  if (/\b(games?)\b/.test(text)) return "gamepad"
  if (/\b(music|audio|songs?)\b/.test(text)) return "music"
  if (/\b(videos?|movies?|films?)\b/.test(text)) return "film"
  if (/\b(code|dev|git)\b/.test(text)) return "code"
  if (/\b(downloads?)\b/.test(text)) return "download"
  if (/\b(screenshots?|captures?)\b/.test(text)) return "camera"
  if (/\b(mail|email)\b/.test(text)) return "mail"
  if (/\b(work|clients?|jobs?|office)\b/.test(text)) return "briefcase"
  if (/\b(web|www|sites?)\b/.test(text)) return "globe"
  return "folder"
}

export function resolveAlcoveGlyph(alcove: Pick<Alcove, "id" | "name" | "isInbox"> & {
  glyph?: string
}): AlcoveGlyphId {
  if (alcove.isInbox) return "inbox"
  if (isAlcoveGlyphId(alcove.glyph)) return alcove.glyph
  return defaultAlcoveGlyph(alcove.id, alcove.name)
}

/** Only AlcoveGlyphMark needs this; kept here so BY_ID stays module-private-ish. */
export function glyphIcon(glyph: AlcoveGlyphId): LucideIcon {
  return BY_ID[glyph]?.Icon ?? Folder
}
