import pkg from "@system.package"
import { log, err } from "../utils.js"

// 自身包名：列表与卸载都要排除，避免启动器列出自己或被误删
export const SELF_ID = "com.libiao.slunch"

/**
 * 扫描已安装的第三方应用：
 * 1. 优先 pkg.list('app')
 * 2. 为空时退回 pkg.list()（不带类型），并按 manifest.type 过滤表盘
 * 每条 getInfo 独立 try/catch，避免单个异常包导致整个列表为空；
 * getInfo 失败时仍以包名占位，保证应用至少可以被启动。
 * @returns {{apps: {id: string, name: string, icon: string|null}[], rawCount: number}}
 */
export function listApps() {
  const ids = []
  const seen = {}
  const push = (item) => {
    const id = typeof item === "string" ? item : (item && (item.package || item.id || item.name))
    if (!id || typeof id !== "string") return
    if (id === SELF_ID || id === "emulator.launcher" || id.indexOf("emulator.") === 0) return
    if (seen[id]) return
    seen[id] = true
    ids.push(id)
  }

  // 原始返回数量（过滤前），用于界面诊断
  let apiRaw = 0

  try {
    const list = pkg.list("app")
    if (Array.isArray(list)) {
      apiRaw = list.length
      list.forEach(push)
    }
  } catch (e) {
    err("APPS", "pkg.list('app') 失败：" + e)
  }

  if (apiRaw === 0) {
    try {
      const all = pkg.list()
      if (Array.isArray(all)) {
        apiRaw = all.length
        all.forEach(push)
      }
      log("APPS", "pkg.list() 兜底数量=" + apiRaw)
    } catch (e) {
      err("APPS", "pkg.list() 失败：" + e)
    }
  }

  log("APPS", "SCAN_RAW n=" + apiRaw + " ids=" + ids.join(","))

  const apps = []
  for (const id of ids) {
    let manifest = null
    try {
      manifest = pkg.getInfo(id)
    } catch (e) {
      err("APPS", "getInfo 失败 " + id + "：" + e)
    }
    // 不带类型枚举时可能混入表盘，按 type 过滤
    if (manifest && manifest.type && manifest.type !== "app") continue

    const iconPath = manifest && manifest.icon ? manifest.icon : ""
    apps.push({
      id: id,
      name: manifest && manifest.name ? manifest.name : id,
      icon: iconPath ? "pkg://" + id + iconPath : null
    })
  }

  apps.sort((a, b) => a.name.toUpperCase().localeCompare(b.name.toUpperCase()))
  return { apps: apps, rawCount: apiRaw }
}
