export const STRIP_TOOL_CATEGORIES = [
  { id: "system", label: "系统" },
  { id: "command", label: "命令" },
  { id: "folders", label: "文件夹" },
  { id: "network", label: "网络" },
  { id: "developer", label: "开发" },
] as const

export type StripToolCategory = (typeof STRIP_TOOL_CATEGORIES)[number]["id"]

export type StripTool = {
  id: string
  label: string
  category: StripToolCategory
  /** ShellExecute target. `%VAR%` is expanded on open. */
  launch: string
  args?: string
  /** Icon source when `launch` has none of its own: `file` or `file,index`. */
  icon?: string
  /** Drawn only when the icon source yields nothing (non-Windows, missing file). */
  glyph: string
}

/** Shown until the user picks a different set in Settings. */
export const DEFAULT_STRIP_TOOL_IDS = ["cmd", "control", "services"]

export const STRIP_TOOLS: StripTool[] = [
  {
    id: "control",
    label: "控制面板",
    category: "system",
    launch: "%SystemRoot%\\System32\\control.exe",
    glyph: "sliders",
  },
  {
    id: "settings",
    label: "Windows 设置",
    category: "system",
    launch: "ms-settings:",
    icon: "%SystemRoot%\\ImmersiveControlPanel\\SystemSettings.exe",
    glyph: "settings",
  },
  {
    id: "services",
    label: "服务",
    category: "system",
    launch: "%SystemRoot%\\System32\\services.msc",
    icon: "%SystemRoot%\\System32\\filemgmt.dll",
    glyph: "cog",
  },
  {
    id: "taskmgr",
    label: "任务管理器",
    category: "system",
    launch: "%SystemRoot%\\System32\\Taskmgr.exe",
    glyph: "layout-list",
  },
  {
    id: "devmgmt",
    label: "设备管理器",
    category: "system",
    launch: "%SystemRoot%\\System32\\devmgmt.msc",
    icon: "%SystemRoot%\\System32\\devmgr.dll,5",
    glyph: "cpu",
  },
  {
    id: "eventvwr",
    label: "事件查看器",
    category: "system",
    launch: "%SystemRoot%\\System32\\eventvwr.msc",
    icon: "%SystemRoot%\\System32\\eventvwr.exe",
    glyph: "scroll",
  },
  {
    id: "resmon",
    label: "资源监视器",
    category: "system",
    launch: "%SystemRoot%\\System32\\resmon.exe",
    glyph: "activity",
  },
  {
    id: "msinfo",
    label: "系统信息",
    category: "system",
    launch: "%SystemRoot%\\System32\\msinfo32.exe",
    glyph: "info",
  },
  {
    id: "diskmgmt",
    label: "磁盘管理",
    category: "system",
    launch: "%SystemRoot%\\System32\\diskmgmt.msc",
    icon: "%SystemRoot%\\System32\\dmdskres.dll",
    glyph: "hard-drive",
  },
  {
    id: "compmgmt",
    label: "计算机管理",
    category: "system",
    launch: "%SystemRoot%\\System32\\compmgmt.msc",
    icon: "%SystemRoot%\\System32\\mycomput.dll,2",
    glyph: "monitor",
  },
  {
    id: "taskschd",
    label: "任务计划程序",
    category: "system",
    launch: "%SystemRoot%\\System32\\taskschd.msc",
    icon: "%SystemRoot%\\System32\\miguiresource.dll,1",
    glyph: "calendar",
  },
  {
    id: "cmd",
    label: "命令提示符",
    category: "command",
    launch: "%SystemRoot%\\System32\\cmd.exe",
    glyph: "terminal",
  },
  {
    id: "powershell",
    label: "PowerShell",
    category: "command",
    launch: "%SystemRoot%\\System32\\WindowsPowerShell\\v1.0\\powershell.exe",
    glyph: "terminal",
  },
  {
    id: "wt",
    label: "Windows Terminal",
    category: "command",
    launch: "wt.exe",
    glyph: "app-window",
  },
  {
    id: "notepad",
    label: "记事本",
    category: "command",
    launch: "%SystemRoot%\\System32\\notepad.exe",
    glyph: "file-text",
  },
  {
    id: "this-pc",
    label: "此电脑",
    category: "folders",
    launch: "shell:MyComputerFolder",
    glyph: "monitor",
  },
  {
    id: "profile",
    label: "用户文件夹",
    category: "folders",
    launch: "shell:Profile",
    glyph: "user",
  },
  {
    id: "appdata",
    label: "AppData",
    category: "folders",
    launch: "shell:AppData",
    glyph: "folder",
  },
  {
    id: "localappdata",
    label: "本地 AppData",
    category: "folders",
    launch: "shell:Local AppData",
    glyph: "folder-open",
  },
  {
    id: "temp",
    label: "临时文件",
    category: "folders",
    launch: "%TEMP%",
    glyph: "folder",
  },
  {
    id: "startup",
    label: "启动文件夹",
    category: "folders",
    launch: "shell:Startup",
    glyph: "rocket",
  },
  {
    id: "downloads",
    label: "下载",
    category: "folders",
    launch: "shell:Downloads",
    glyph: "download",
  },
  {
    id: "ncpa",
    label: "网络连接",
    category: "network",
    launch: "%SystemRoot%\\System32\\ncpa.cpl",
    glyph: "network",
  },
  {
    id: "firewall",
    label: "Windows 防火墙",
    category: "network",
    launch: "%SystemRoot%\\System32\\wf.msc",
    icon: "%SystemRoot%\\System32\\FirewallControlPanel.dll",
    glyph: "shield",
  },
  {
    id: "env",
    label: "环境变量",
    category: "developer",
    launch: "%SystemRoot%\\System32\\rundll32.exe",
    args: "sysdm.cpl,EditEnvironmentVariables",
    icon: "%SystemRoot%\\System32\\sysdm.cpl",
    glyph: "braces",
  },
  {
    id: "optionalfeatures",
    label: "可选功能",
    category: "developer",
    launch: "%SystemRoot%\\System32\\optionalfeatures.exe",
    glyph: "boxes",
  },
  {
    id: "developers",
    label: "开发者设置",
    category: "developer",
    launch: "ms-settings:developers",
    icon: "%SystemRoot%\\ImmersiveControlPanel\\SystemSettings.exe",
    glyph: "code",
  },
  {
    id: "regedit",
    label: "注册表编辑器",
    category: "developer",
    launch: "%SystemRoot%\\regedit.exe",
    glyph: "database",
  },
  {
    id: "godmode",
    label: "所有任务",
    category: "developer",
    launch: "shell:::{ED7BA470-8E54-465E-825C-99712043E01C}",
    glyph: "layout-grid",
  },
]

const KNOWN_IDS = new Set(STRIP_TOOLS.map((tool) => tool.id))

/** Drops unknown ids. Missing / non-array values become the defaults. */
export function migrateStripToolIds(ids: unknown): string[] {
  if (!Array.isArray(ids)) return [...DEFAULT_STRIP_TOOL_IDS]
  return uniqueKnown(ids)
}

export function uniqueKnown(ids: unknown[]): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const id of ids) {
    if (typeof id !== "string" || !KNOWN_IDS.has(id) || seen.has(id)) continue
    seen.add(id)
    out.push(id)
  }
  return out
}

/** Catalog order, so the left cluster stays still when the user toggles items. */
export function toolsForIds(ids: string[] | null | undefined): StripTool[] {
  const selected = new Set(Array.isArray(ids) ? ids : DEFAULT_STRIP_TOOL_IDS)
  return STRIP_TOOLS.filter((tool) => selected.has(tool.id))
}

export function toggleStripToolId(ids: string[], id: string): string[] {
  if (!KNOWN_IDS.has(id)) return ids
  return ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]
}
