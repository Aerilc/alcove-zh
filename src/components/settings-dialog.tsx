import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { StripToolGlyph } from "@/components/strip-tool-glyph"
import { Minus, Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { DENSITY_CONFIG } from "@/lib/density"
import { TOP_SLOTS_MAX, TOP_SLOTS_MIN, clampSlotCount } from "@/lib/frecency"
import {
  STRIP_TOOL_CATEGORIES,
  STRIP_TOOLS,
  toggleStripToolId,
} from "@/lib/strip-tools"
import { invoke, isTauri } from "@/lib/tauri"
import { checkForUpdate } from "@/lib/update"
import type {
  Density,
  LayoutId,
  StripEdge,
  SurfaceTone,
  TextSize,
} from "@/types"

type SettingsDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  layoutId: LayoutId
  density: Density
  focusMode: boolean
  stripEdge: StripEdge
  surfaceTone: SurfaceTone
  textSize: TextSize
  strongText: boolean
  stripToolIds: string[]
  topSlotCount: number
  desktopAttached?: boolean | null
  onLayout: (id: LayoutId) => void
  onDensity: (density: Density) => void
  onFocusMode: (on: boolean) => void
  onStripEdge: (edge: StripEdge) => void
  onSurfaceTone: (tone: SurfaceTone) => void
  onTextSize: (size: TextSize) => void
  onStrongText: (on: boolean) => void
  onStripToolIds: (ids: string[]) => void
  autoDriveDrawers: boolean
  onAutoDriveDrawers: (enabled: boolean) => void
  onTopSlotCount: (count: number) => void
  onCollapseAll: () => void
  onDropIncoming: () => void
  onLoadSample: () => void
  onStartEmpty: () => void
  onToggleDesktopLayer?: () => void
}

const LAYOUTS: { id: LayoutId; label: string }[] = [
  { id: "work", label: "工作" },
  { id: "home", label: "家庭" },
  { id: "clean", label: "简洁" },
]

const TONES: { value: SurfaceTone; label: string }[] = [
  { value: "blend", label: "透出" },
  { value: "tinted", label: "染色" },
  { value: "solid", label: "纯色" },
]

const TEXT_SIZES_OPTIONS: { value: TextSize; label: string }[] = [
  { value: "default", label: "默认" },
  { value: "large", label: "大" },
  { value: "larger", label: "更大" },
]

const TONE_HINT: Record<SurfaceTone, string> = {
  blend: "壁纸会透过侧栏、常用条和抽屉显示",
  tinted: "侧栏、常用条和抽屉融在壁纸里",
  solid: "纯色纸面或石板色，不受壁纸影响",
}

type SettingsTab = "general" | "strip" | "system"

const TABS: { id: SettingsTab; label: string }[] = [
  { id: "general", label: "通用" },
  { id: "strip", label: "常用条" },
  { id: "system", label: "系统" },
]

export function SettingsDialog(props: SettingsDialogProps) {
  const [tab, setTab] = useState<SettingsTab>("general")

  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="gap-0 p-5 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>设置</DialogTitle>
        </DialogHeader>

        <div className="-mx-5 mt-3 flex gap-1 border-b border-border px-5 pb-3">
          {TABS.map((t) => (
            <Button
              key={t.id}
              size="sm"
              variant={tab === t.id ? "secondary" : "ghost"}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </Button>
          ))}
        </div>

        <div className="-mx-5 flex h-[min(440px,60vh)] flex-col gap-5 overflow-y-auto px-5 py-4">
          {tab === "general" && <GeneralTab {...props} />}
          {tab === "strip" && <StripTab {...props} />}
          {tab === "system" && <SystemTab {...props} />}
        </div>
      </DialogContent>
    </Dialog>
  )
}

function GeneralTab(props: SettingsDialogProps) {
  return (
    <>
      <section className="flex flex-col gap-2">
        <p className="text-xs font-medium text-muted-foreground">布局</p>
        <Segmented
          value={props.layoutId}
          options={LAYOUTS.map((l) => ({ value: l.id, label: l.label }))}
          onChange={props.onLayout}
        />
      </section>

      <section className="flex flex-col gap-2">
        <p className="text-xs font-medium text-muted-foreground">表面效果</p>
        <Segmented
          value={props.surfaceTone}
          options={TONES}
          onChange={props.onSurfaceTone}
        />
        <p className="text-xs text-muted-foreground">
          {TONE_HINT[props.surfaceTone]}
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <p className="text-xs font-medium text-muted-foreground">图标大小</p>
        <Segmented
          value={props.density}
          options={(Object.keys(DENSITY_CONFIG) as Density[]).map((d) => ({
            value: d,
            label: DENSITY_CONFIG[d].label,
          }))}
          onChange={props.onDensity}
        />
      </section>

      <section className="flex flex-col gap-2">
        <p className="text-xs font-medium text-muted-foreground">文字大小</p>
        <Segmented
          value={props.textSize}
          options={TEXT_SIZES_OPTIONS}
          onChange={props.onTextSize}
        />
      </section>

      <SettingRow
        label="文字加深"
        description="标签更深、分隔线更清晰"
      >
        <Switch checked={props.strongText} onCheckedChange={props.onStrongText} />
      </SettingRow>

      <Separator />

      <SettingRow
        label="只展开一个抽屉"
        description="展开一个抽屉时收起其他抽屉"
      >
        <Switch checked={props.focusMode} onCheckedChange={props.onFocusMode} />
      </SettingRow>

      <SettingRow
        label="全部收起"
        description="把所有打开的抽屉收成小条"
      >
        <Button size="sm" variant="outline" onClick={props.onCollapseAll}>
          全部收起
        </Button>
      </SettingRow>
    </>
  )
}

function StripTab(props: SettingsDialogProps) {
  return (
    <>
      <section className="flex flex-col gap-2">
        <p className="text-xs font-medium text-muted-foreground">
          屏幕位置
        </p>
        <Segmented
          value={props.stripEdge}
          options={[
            { value: "top", label: "顶部" },
            { value: "bottom", label: "底部" },
          ]}
          onChange={props.onStripEdge}
        />
      </section>

      <SettingRow
        label="常用条上的应用"
        description={`常用条用你常打开的内容填满多少个位置，最多 ${TOP_SLOTS_MAX} 个。下面的快捷方式不算在内。`}
      >
        <Stepper
          value={clampSlotCount(props.topSlotCount)}
          min={TOP_SLOTS_MIN}
          max={TOP_SLOTS_MAX}
          onChange={props.onTopSlotCount}
        />
      </SettingRow>

      <Separator />

      <section className="flex min-h-0 flex-1 flex-col gap-2">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-muted-foreground">快捷方式</p>
          <Badge variant="outline">已选 {props.stripToolIds.length} 个</Badge>
        </div>
        <p className="text-xs text-muted-foreground">
          显示在常用条左侧，在你固定的应用之前。
        </p>
        <StripToolPicker
          selected={props.stripToolIds}
          onChange={props.onStripToolIds}
        />
      </section>
    </>
  )
}

type SearchHotkey = { choice: string; active: string }

function SystemTab(props: SettingsDialogProps) {
  const [winTaskbarHidden, setWinTaskbarHidden] = useState(false)
  const [autostartOn, setAutostartOn] = useState(false)
  const [hotkey, setHotkey] = useState<SearchHotkey>({ choice: "ctrl-space", active: "" })
  useEffect(() => {
    if (!isTauri()) return
    invoke<SearchHotkey>("search_hotkey").then(setHotkey).catch(() => undefined)
    invoke<boolean>("windows_taskbar_hidden")
      .then(setWinTaskbarHidden)
      .catch(() => undefined)
    invoke<boolean>("autostart_enabled")
      .then(setAutostartOn)
      .catch(() => undefined)
  }, [])

  const showDesktop = Boolean(props.onToggleDesktopLayer) || isTauri()

  return (
    <>
      {showDesktop ? (
        <>
          <section className="flex flex-col gap-3">
            <p className="text-xs font-medium text-muted-foreground">桌面</p>
            {props.onToggleDesktopLayer ? (
              <SettingRow
                label="用作桌面"
                description="Alcove 铺满 Windows 桌面，而不是悬浮成一个窗口"
              >
                <Switch
                  checked={Boolean(props.desktopAttached)}
                  onCheckedChange={props.onToggleDesktopLayer}
                />
              </SettingRow>
            ) : null}
            {isTauri() ? (
              <SettingRow
                label="隐藏 Windows 任务栏"
                description="运行中的应用仍在任务栏上——鼠标移到屏幕边缘可预览"
              >
                <Switch
                  checked={winTaskbarHidden}
                  onCheckedChange={(hidden) => {
                    invoke<boolean>("set_windows_taskbar_hidden", { hidden })
                      .then(setWinTaskbarHidden)
                      .catch((err) => {
                        toast(err instanceof Error ? err.message : String(err))
                      })
                  }}
                />
              </SettingRow>
            ) : null}
            {isTauri() ? (
              <SettingRow
                label="为 U 盘打开抽屉"
                description="插入时打开为抽屉，拔出时关闭"
              >
                <Switch
                  checked={props.autoDriveDrawers}
                  onCheckedChange={props.onAutoDriveDrawers}
                />
              </SettingRow>
            ) : null}
          </section>
          <Separator />
        </>
      ) : null}

      {isTauri() ? (
        <>
          <section className="flex flex-col gap-3">
            <p className="text-xs font-medium text-muted-foreground">启动</p>
            <section className="flex flex-col gap-2">
              <p className="text-xs font-medium">搜索快捷键</p>
              <p className="text-xs text-muted-foreground">
                在 Windows 任何地方打开搜索。{" "}
                {hotkey.active ? `当前：${hotkey.active}。` : "当前：无。"} Ctrl+Space 在多数代码编辑器里也是自动补全。
              </p>
              <Segmented
                value={hotkey.choice}
                options={[
                  { value: "ctrl-space", label: "Ctrl+Space" },
                  { value: "ctrl-alt-space", label: "Ctrl+Alt+Space" },
                  { value: "off", label: "关闭" },
                ]}
                onChange={(choice) => {
                  invoke<SearchHotkey>("set_search_hotkey", { choice })
                    .then(setHotkey)
                    .catch((err) => {
                      toast(err instanceof Error ? err.message : String(err))
                      invoke<SearchHotkey>("search_hotkey").then(setHotkey).catch(() => undefined)
                    })
                }}
              />
            </section>
            <SettingRow
              label="登录时启动"
              description="Windows 登录时自动启动 Alcove"
            >
              <Switch
                checked={autostartOn}
                onCheckedChange={(enabled) => {
                  invoke<boolean>("set_autostart", { enabled })
                    .then(setAutostartOn)
                    .catch((err) => {
                      toast(err instanceof Error ? err.message : String(err))
                    })
                }}
              />
            </SettingRow>
          </section>
          <Separator />
        </>
      ) : null}


      {isTauri() ? (
        <>
          <section className="flex flex-col gap-3">
            <p className="text-xs font-medium text-muted-foreground">更新</p>
            <SettingRow
              label="检查更新"
              description="Alcove 启动后不久也会自动检查一次"
            >
              <Button size="sm" variant="outline" onClick={checkForUpdate}>
                检查
              </Button>
            </SettingRow>
          </section>
          <Separator />
        </>
      ) : null}

      <section className="flex flex-col gap-3">
        <p className="text-xs font-medium text-muted-foreground">维护</p>
        <SettingRow
          label={isTauri() ? "桌面图标" : "示例桌面"}
          description={
            isTauri()
              ? "重新读取 Windows 桌面上的图标"
              : "加载示例桌面"
          }
        >
          <Button size="sm" variant="outline" onClick={props.onLoadSample}>
            {isTauri() ? "重新加载" : "加载"}
          </Button>
        </SettingRow>
        <SettingRow
          label="收件箱"
          description="清空全部，从空收件箱重新开始"
        >
          <Button size="sm" variant="outline" onClick={props.onStartEmpty}>
            Start empty
          </Button>
        </SettingRow>
        <SettingRow
          label="测试放入"
          description="往桌面上放一个示例文件"
        >
          <Button size="sm" variant="outline" onClick={props.onDropIncoming}>
            Drop a file
          </Button>
        </SettingRow>
      </section>
    </>
  )
}

function SettingRow({
  label,
  description,
  children,
}: {
  label: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex flex-col gap-0.5">
        <p className="text-sm">{label}</p>
        {description ? (
          <p className="text-xs text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {children}
    </div>
  )
}

/** Minus / value / plus. The ends disable at the limits, which says what they are. */
function Stepper({
  value,
  min,
  max,
  onChange,
}: {
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}) {
  return (
    <div className="inline-flex items-center gap-0.5 rounded-[10px] bg-foreground/5 p-[3px]">
      <Button
        size="icon"
        variant="ghost"
        className="size-[26px]"
        aria-label="减少位置"
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        <Minus className="size-3.5" />
      </Button>
      <span className="w-7 text-center text-[0.8rem] font-medium tabular-nums">
        {value}
      </span>
      <Button
        size="icon"
        variant="ghost"
        className="size-[26px]"
        aria-label="增加位置"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus className="size-3.5" />
      </Button>
    </div>
  )
}

function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}) {
  return (
    <div className="inline-flex w-fit gap-0.5 rounded-[10px] bg-foreground/5 p-[3px]">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={cn(
            "h-[26px] rounded-lg px-3.5 text-[0.8rem] font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
            option.value === value
              ? "bg-foreground/15 text-foreground"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

function StripToolPicker({
  selected,
  onChange,
}: {
  selected: string[]
  onChange: (ids: string[]) => void
}) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto rounded-lg border border-border p-2">
      {STRIP_TOOL_CATEGORIES.map((category) => (
        <div key={category.id} className="mb-2 last:mb-0">
          <p className="px-1 pb-1 text-[11px] font-medium text-muted-foreground">
            {category.label}
          </p>
          {STRIP_TOOLS.filter((tool) => tool.category === category.id).map((tool) => {
            const on = selected.includes(tool.id)
            return (
              <label
                key={tool.id}
                className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-0.5 text-sm hover:bg-muted/60"
              >
                <input
                  type="checkbox"
                  className="size-3.5 accent-[var(--sel)]"
                  checked={on}
                  onChange={() => onChange(toggleStripToolId(selected, tool.id))}
                />
                <StripToolGlyph tool={tool} size={18} />
                {tool.label}
              </label>
            )
          })}
        </div>
      ))}
    </div>
  )
}
