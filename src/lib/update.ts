import { useEffect } from "react"
import { toast } from "sonner"
import { invoke, isTauri } from "./tauri.ts"

/** Long enough that the desk is drawn and settled before we touch the network. */
const CHECK_DELAY_MS = 20_000

/**
 * Download the new build and restart into it. Rust hands the desktop back to
 * Explorer first, so the gap between the two processes is not an empty desktop.
 */
export function installUpdate() {
  toast("正在下载更新…", { id: "alcove-update" })
  invoke("install_update").catch((error) => {
    toast(typeof error === "string" ? error : "无法安装更新", {
      id: "alcove-update",
    })
  })
}

/**
 * The one toast that never times out, so it is also the one that has to be
 * dismissable — it sits over the top-right of an open drawer, which is where
 * the drawer keeps its own controls. Later is honest: the offer comes back on
 * the next run, and Settings can ask for it again before that.
 */
function offer(version: string) {
  toast(`Alcove ${version} 可用`, {
    id: "alcove-update",
    duration: Infinity,
    action: { label: "安装", onClick: installUpdate },
    cancel: { label: "稍后", onClick: () => undefined },
  })
}

/** Look now. Used by the Settings button, where silence would read as broken. */
export function checkForUpdate() {
  if (!isTauri()) return
  invoke<string | null>("update_available")
    .then((available) => {
      if (available) offer(available)
      else toast("Alcove 已是最新版本", { id: "alcove-update" })
    })
    .catch(() => toast("无法连接更新源", { id: "alcove-update" }))
}

/**
 * One quiet check per run, on the primary desk only: every monitor renders its
 * own copy of the shell, and three identical toasts is not three times the news.
 * A failed check says nothing — being offline is not an event worth a popup.
 */
export function useUpdateCheck(enabled: boolean) {
  useEffect(() => {
    if (!enabled || !isTauri()) return
    let alive = true
    const timer = window.setTimeout(() => {
      invoke<string | null>("update_available")
        .then((available) => {
          if (alive && available) offer(available)
        })
        .catch(() => undefined)
    }, CHECK_DELAY_MS)
    return () => {
      alive = false
      window.clearTimeout(timer)
    }
  }, [enabled])
}
