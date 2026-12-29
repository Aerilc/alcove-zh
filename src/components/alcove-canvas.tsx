import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import type { PointerEvent } from "react"
import { DesktopIconTile, IconContextItems } from "@/components/desktop-icon"
import { FolderItems } from "@/components/folder-items"
import { FolderCrumbs } from "@/components/folder-crumbs"
import { FolderViewSwitch } from "@/components/folder-view-switch"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AlcoveGlyphGrid, AlcoveGlyphMark, resolveAlcoveGlyph } from "@/lib/alcove-glyphs"
import { ALCOVE_COLOR_STYLES, tintStyle } from "@/lib/colors"
import { DENSITY_CONFIG } from "@/lib/density"
import { folderIconSize, folderViewFor } from "@/lib/folder-view"
import { iconPack } from "@/lib/icon-select"
import { ALCOVE_COLOR_IDS } from "@/types"
import { cn } from "@/lib/utils"
import type { Alcove, AlcoveColor, Density, DesktopIcon, FolderView, IconGroup } from "@/types"
import { ChevronDown, ChevronUp, Eject, FolderPlus, Minimize2, Pencil, Search, Trash2, X } from "lucide-react"

type AlcoveCanvasProps = {
  alcove: Alcove
  icons: DesktopIcon[]
  allAlcoves: Alcove[]
  pinIds: string[]
  density: Density
  highlightedIconId: string | null
  selectedIds?: string[]
  onClose: () => void
  onCompact: () => void
  onEdit: () => void
  onDelete?: () => void
  onRecolor: (color: AlcoveColor) => void
  onSetGlyph: (glyph: string) => void
  onOpenIcon: (icon: DesktopIcon) => void
  onRenameIcon: (icon: DesktopIcon) => void
  onSetPinned: (iconIds: string[], pinned: boolean) => void
  onMoveIcon: (iconId: string, alcoveId: string) => void
  onNewAlcoveWith: (icons: DesktopIcon[]) => void
  onPaste?: () => void
  onDeleteIcon?: (icon: DesktopIcon) => void
  onIconPointerDown?: (icon: DesktopIcon, event: PointerEvent) => void
  onNewGroup: () => void
  onRenameGroup: (group: IconGroup) => void
  onDeleteGroup: (groupId: string) => void
  onMoveGroup: (groupId: string, delta: number) => void
  onMoveIconToGroup: (iconId: string, groupId: string | null) => void
  onFolderView?: (view: FolderView) => void
  /** Folder currently shown, when drilled below the drawer's own folder. */
  folderPath?: string | null
  onCrumb?: (path: string) => void
  onOpenFolderHere?: () => void
  /** Only passed for a drawer mirroring a removable volume. */
  onEject?: () => void
}

const UNGROUPED = "其他"

const ICON_BTN =
  "home-ink flex size-7 items-center justify-center rounded-md outline-none transition-colors duration-150 hover:bg-veil-hover focus-visible:outline-2 focus-visible:outline-sel"

const FILTER =
  "home-ink h-8 border-transparent bg-veil pr-2 pl-8 placeholder:text-home-ink-faint focus-visible:border-sel focus-visible:ring-sel/25 text-ui md:text-ui"

/** Group-row controls: hidden until the row is hovered or focused, then quiet. */
const GROUP_BTN =
  "home-ink-faint flex size-6 items-center justify-center rounded-md outline-none transition-colors duration-150 hover:bg-veil-hover hover:home-ink focus-visible:outline-2 focus-visible:outline-sel disabled:opacity-30 disabled:hover:bg-transparent"

/** Shared so an ungrouped Alcove keeps a stable identity across renders. */
const NO_GROUPS: IconGroup[] = []

/**
 * A drawer opened across the free desktop space: user-named rows, top to bottom,
 * with anything uncurated collected in a trailing row. Not a window — the caller
 * dismisses it on click-away.
 */
export function AlcoveCanvas({
  alcove,
  icons,
  allAlcoves,
  pinIds,
  density,
  highlightedIconId,
  selectedIds = [],
  onClose,
  onCompact,
  onEdit,
  onDelete,
  onRecolor,
  onSetGlyph,
  onOpenIcon,
  onRenameIcon,
  onSetPinned,
  onMoveIcon,
  onNewAlcoveWith,
  onPaste,
  onDeleteIcon,
  onIconPointerDown,
  onNewGroup,
  onRenameGroup,
  onDeleteGroup,
  onMoveGroup,
  onMoveIconToGroup,
  onFolderView,
  folderPath,
  onCrumb,
  onOpenFolderHere,
  onEject,
}: AlcoveCanvasProps) {
  const [query, setQuery] = useState("")
  const config = DENSITY_CONFIG[density]
  const groups = alcove.groups ?? NO_GROUPS
  const ctxIconRef = useRef<DesktopIcon | null>(null)
  const [menuIcon, setMenuIcon] = useState<DesktopIcon | null>(null)
  const openRef = useRef(onOpenIcon)
  const handleOpen = useCallback((icon: DesktopIcon) => {
    openRef.current(icon)
  }, [])

  useEffect(() => {
    openRef.current = onOpenIcon
  }, [onOpenIcon])

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return icons
    return icons.filter((icon) => icon.name.toLowerCase().includes(needle))
  }, [icons, query])

  const rows = useMemo(() => {
    const known = new Set(groups.map((group) => group.id))
    const byGroup = new Map<string, DesktopIcon[]>()
    const loose: DesktopIcon[] = []
    for (const icon of filtered) {
      const groupId = icon.groupId
      if (!groupId || !known.has(groupId)) {
        loose.push(icon)
        continue
      }
      const bucket = byGroup.get(groupId)
      if (bucket) bucket.push(icon)
      else byGroup.set(groupId, [icon])
    }
    return { byGroup, loose }
  }, [filtered, groups])

  const itemView = alcove.folderPath ? folderViewFor(alcove) : "icons"
  const itemSize = alcove.folderPath
    ? folderIconSize(itemView, config.icon)
    : config.icon

  const grid = (items: DesktopIcon[], empty: string) =>
    alcove.folderPath ? (
      <FolderItems
        items={items}
        view={itemView}
        iconSize={itemSize}
        highlightedIconId={highlightedIconId}
        selectedIds={selectedIds}
        empty={empty}
        onOpen={handleOpen}
        onPointerDown={onIconPointerDown}
      />
    ) : items.length === 0 ? (
      <p className="home-ink-faint px-1 py-3 text-label">{empty}</p>
    ) : (
      <div
        className="grid gap-x-1.5 gap-y-1"
        style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${config.icon + 40}px, 1fr))` }}
      >
        {items.map((icon) => (
          <DesktopIconTile
            key={icon.id}
            icon={icon}
            size={config.icon}
            highlighted={highlightedIconId === icon.id}
            selected={selectedIds.includes(icon.id)}
            onWallpaper
            onOpen={handleOpen}
            onPointerDown={onIconPointerDown}
          />
        ))}
      </div>
    )

  return (
    <section
      data-alcove-id={alcove.id}
      aria-label={alcove.name}
      className="alcove-rise flex h-full w-full min-h-0 flex-col overflow-hidden rounded-[14px] border border-dock-line bg-dock"
    >
      <header className="flex items-center gap-2.5 px-4 pt-3 pb-2">
        <span
          style={tintStyle(alcove.color)}
          className="flex size-8 items-center justify-center rounded-[9px]"
        >
          <AlcoveGlyphMark
            glyph={resolveAlcoveGlyph(alcove)}
            className="tint home-mark size-4"
          />
        </span>
        <ContextMenu>
          <ContextMenuTrigger asChild>
            <button
              type="button"
              onDoubleClick={alcove.removable ? undefined : onEdit}
              className="rounded-md text-left outline-none focus-visible:outline-2 focus-visible:outline-sel"
            >
              <span className="home-ink text-title font-medium">{alcove.name}</span>
              <span className="home-ink-faint ml-2 text-ui">
                {query.trim() ? `${filtered.length}/${icons.length}` : icons.length}
              </span>
            </button>
          </ContextMenuTrigger>
          <ContextMenuContent>
            {alcove.removable ? (
              // Renaming or relinking a drive drawer is undone by the next
              // poll, and deleting it just brings it back with a new id.
              <ContextMenuItem onSelect={onEject}>Eject {alcove.name}</ContextMenuItem>
            ) : (
              <ContextMenuItem onSelect={onEdit}>编辑…</ContextMenuItem>
            )}
            {!alcove.isInbox ? (
              <ContextMenuSub>
                <ContextMenuSubTrigger>图标</ContextMenuSubTrigger>
                <ContextMenuSubContent className="w-[232px] p-2">
                  <AlcoveGlyphGrid value={resolveAlcoveGlyph(alcove)} onChange={onSetGlyph} />
                </ContextMenuSubContent>
              </ContextMenuSub>
            ) : null}
            <ContextMenuSub>
              <ContextMenuSubTrigger>颜色</ContextMenuSubTrigger>
              <ContextMenuSubContent>
                {ALCOVE_COLOR_IDS.map((color) => (
                  <ContextMenuItem key={color} onSelect={() => onRecolor(color)}>
                    <span aria-hidden style={tintStyle(color)} className="tint-dot size-2.5 rounded-full" />
                    {ALCOVE_COLOR_STYLES[color].label}
                  </ContextMenuItem>
                ))}
              </ContextMenuSubContent>
            </ContextMenuSub>
            {onDelete && !alcove.removable ? (
              <>
                <ContextMenuSeparator />
                <ContextMenuItem variant="destructive" onSelect={onDelete}>
                  删除抽屉
                </ContextMenuItem>
              </>
            ) : null}
          </ContextMenuContent>
        </ContextMenu>
        {alcove.folderPath ? (
          <FolderCrumbs
            root={alcove.folderPath}
            path={folderPath}
            onCrumb={onCrumb}
            onOpenHere={onOpenFolderHere}
            className="min-w-0 max-w-[32rem] text-label"
          />
        ) : null}
        {alcove.removable ? (
          // A removable drawer lasts as long as the stick is in the port, so
          // renaming or deleting it would only be undone by the next poll.
          // Eject is the one thing you can usefully do to it.
          <button
            type="button"
            title={`弹出 ${alcove.name}`}
            aria-label={`弹出 ${alcove.name}`}
            onClick={onEject}
            className={ICON_BTN}
          >
            <Eject className="size-3.5" />
          </button>
        ) : (
          <>
            <button
              type="button"
              title="编辑抽屉"
              aria-label="编辑抽屉"
              onClick={onEdit}
              className={ICON_BTN}
            >
              <Pencil className="size-3.5" />
            </button>
            {onDelete ? (
              <button
                type="button"
                title="删除抽屉"
                aria-label="删除抽屉"
                onClick={onDelete}
                className={cn(ICON_BTN, "hover:text-destructive")}
              >
                <Trash2 className="size-3.5" />
              </button>
            ) : null}
          </>
        )}

        <div className="relative ml-auto w-56">
          <Search className="home-ink-faint pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="筛选"
            aria-label={`Filter ${alcove.name}`}
            className={FILTER}
          />
        </div>
        {alcove.folderPath && onFolderView ? (
          <FolderViewSwitch value={itemView} onChange={onFolderView} />
        ) : null}
        <Button
          size="sm"
          variant="ghost"
          onClick={onNewGroup}
          className="home-ink h-8 gap-1.5 px-2 hover:bg-veil-hover"
        >
          <FolderPlus className="size-4" />
          <span className="text-ui">新建分组</span>
        </Button>
        <Button
          size="icon"
          variant="ghost"
          title="显示为小面板"
          aria-label="显示为小面板"
          onClick={onCompact}
          className="home-ink size-8 hover:bg-veil-hover"
        >
          <Minimize2 className="size-4" />
        </Button>
        <Button
          size="icon"
          variant="ghost"
          title="关闭"
          aria-label="关闭"
          onClick={onClose}
          className="home-ink size-8 hover:bg-veil-hover"
        >
          <X className="size-4" />
        </Button>
      </header>

      <ContextMenu
        onOpenChange={(open) => {
          if (open) setMenuIcon(ctxIconRef.current)
          else setMenuIcon(null)
        }}
      >
        <ContextMenuTrigger asChild>
          <div
            data-drawer-scroll=""
            className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pt-1 pb-4"
            onContextMenuCapture={(event) => {
              const node = event.target
              if (!(node instanceof Element)) {
                ctxIconRef.current = null
                return
              }
              const host = node.closest("[data-desktop-icon]")
              const id = host instanceof HTMLElement ? host.dataset.desktopIcon : undefined
              ctxIconRef.current = id
                ? (filtered.find((icon) => icon.id === id) ?? null)
                : null
            }}
          >
        {groups.map((group, index) => (
          <div
            key={group.id}
            data-group-row={group.id}
            data-group-owner={alcove.id}
            className="rounded-lg px-1"
          >
            <ContextMenu>
              <ContextMenuTrigger asChild>
                <div className="group/row mb-1 flex w-full items-center gap-2 border-b border-dock-line pb-1.5">
                  <button
                    type="button"
                    onDoubleClick={() => onRenameGroup(group)}
                    className="rounded text-left outline-none focus-visible:outline-2 focus-visible:outline-sel"
                  >
                    <span className="home-ink text-label font-medium tracking-[0.08em] uppercase">
                      {group.name}
                    </span>
                    <span className="home-ink-faint ml-2 text-label">
                      {rows.byGroup.get(group.id)?.length ?? 0}
                    </span>
                  </button>
                  <span className="flex-1" />
                  <span className="flex items-center gap-0.5 opacity-0 transition-opacity duration-150 group-hover/row:opacity-100 focus-within:opacity-100">
                    <button
                      type="button"
                      title="上移"
                      aria-label="分组上移"
                      disabled={index === 0}
                      onClick={() => onMoveGroup(group.id, -1)}
                      className={GROUP_BTN}
                    >
                      <ChevronUp className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      title="下移"
                      aria-label="分组下移"
                      disabled={index === groups.length - 1}
                      onClick={() => onMoveGroup(group.id, 1)}
                      className={GROUP_BTN}
                    >
                      <ChevronDown className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      title="重命名分组"
                      aria-label="重命名分组"
                      onClick={() => onRenameGroup(group)}
                      className={GROUP_BTN}
                    >
                      <Pencil className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      title="删除分组"
                      aria-label="删除分组"
                      onClick={() => onDeleteGroup(group.id)}
                      className={cn(GROUP_BTN, "hover:text-destructive")}
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </span>
                </div>
              </ContextMenuTrigger>
              <ContextMenuContent>
                <ContextMenuItem onSelect={() => onRenameGroup(group)}>重命名分组</ContextMenuItem>
                <ContextMenuItem disabled={index === 0} onSelect={() => onMoveGroup(group.id, -1)}>
                  上移
                </ContextMenuItem>
                <ContextMenuItem
                  disabled={index === groups.length - 1}
                  onSelect={() => onMoveGroup(group.id, 1)}
                >
                  下移
                </ContextMenuItem>
                <ContextMenuSeparator />
                <ContextMenuItem variant="destructive" onSelect={() => onDeleteGroup(group.id)}>
                  删除分组
                </ContextMenuItem>
              </ContextMenuContent>
            </ContextMenu>
            {grid(rows.byGroup.get(group.id) ?? [], "把图标拖到这里。")}
          </div>
        ))}

        <div
          data-group-row=""
          data-group-owner={alcove.id}
          className="rounded-lg px-1"
        >
          {groups.length > 0 ? (
            <div className="mb-1 flex items-center gap-2 border-b border-dock-line pb-1.5">
              <span className="home-ink-faint text-label font-medium tracking-[0.08em] uppercase">
                {UNGROUPED}
              </span>
              <span className="home-ink-faint text-label">{rows.loose.length}</span>
            </div>
          ) : null}
          {grid(
            rows.loose,
            query.trim() ? `没有图标匹配 “${query.trim()}”.` : "这个抽屉是空的。",
          )}
        </div>
          </div>
        </ContextMenuTrigger>
        <ContextMenuContent>
          {menuIcon ? (
            <IconContextItems
              icon={menuIcon}
              pack={iconPack(menuIcon, selectedIds, icons)}
              alcoves={allAlcoves}
              pinned={pinIds.includes(menuIcon.id)}
              groups={groups}
              onOpen={onOpenIcon}
              onRename={onRenameIcon}
              onSetPinned={onSetPinned}
              onMove={onMoveIcon}
              onMoveToGroup={onMoveIconToGroup}
              onNewAlcove={onNewAlcoveWith}
              onDelete={onDeleteIcon}
            />
          ) : (
            <>
              {onPaste ? (
                <ContextMenuItem onSelect={onPaste}>粘贴</ContextMenuItem>
              ) : null}
            </>
          )}
        </ContextMenuContent>
      </ContextMenu>
    </section>
  )
}
