# Slunch

**Slunch**（S + Launch）是一个运行在 **OPPO Watch S（OWW262，Glyphix OS，466×466 圆屏）** 上的第三方启动器与包管理器。

它源自 [purrrock/PurrLaunch](https://github.com/purrrock/PurrLaunch)（MIT），针对 OPPO Watch S 的圆屏与中文环境做了完整适配，并改用独立包名，避免与原版 PurrLaunch 或其他设备上的同包名应用冲突。

---

## 这个项目做了什么

| 改动 | 说明 |
|---|---|
| 圆屏适配 | 以 `designWidth: 410` 重新排布所有页面，左右 44px、上下 84px 安全边距，列表卡片、确认弹窗、系统信息卡都不会被圆形屏幕弧线裁切 |
| 全中文界面 | 首页、菜单、系统信息、文件管理、卸载、文本查看、确认弹窗全部汉化 |
| 独立包名 | `com.libiao.slunch`，不再伪装成 `com.xfaith.woodenfish`，可以和原版共存、不会互相覆盖 |
| 应用更名 | 桌面与应用内名称统一为 **Slunch**，并配套一枚 192×192 图标 |
| 深链支持 | 支持 `app://com.libiao.slunch/pages/xxx` 直接打开指定页面 |

---

## 功能

- **应用列表与启动**：列出所有已安装的第三方应用（按名称排序），点击即启动。
- **安装 `.pkg`**：文件管理 → 存储 → 选中安装包 → 安装；安装完成后可选择删除原包以节省空间。
- **卸载应用**：菜单 → 卸载应用 → 选择应用 → 确认卸载（Slunch 自身不会出现在列表中，避免误删）。
- **文件管理**：浏览 `存储 / 应用 / 缓存` 三个虚拟目录，支持删除文件、文本预览。
- **文本查看**：自动识别 `.txt / .log / .md / .json / .xml / .ux / .js` 等文本文件，直接在手表上阅读。
- **系统信息**：设备型号、运行环境、屏幕形状与分辨率、已装应用数、存储空间、内存配置。

---

## 为什么需要它

OPPO Watch S 的桌面菜单是硬编码的，侧载的第三方应用不会自动出现在桌面上。Slunch 把已安装的第三方应用集中到一个列表里，从手腕上就能启动、安装、卸载，不必每次掏出手机。

---

## 构建

```bash
gx build -d oppo-rtos-watch -f
```

产物：

```
.glyphix-work/dist/oppo-rtos-watch/com.libiao.slunch/bundle.pkg
```

仓库内已附带一份预构建产物：[`releases/com.libiao.slunch.pkg`](releases/com.libiao.slunch.pkg)。

---

## 安装到手表

1. 用「瑰元助手」等调试通道把 `bundle.pkg` 推到手机并安装（OWS 走调试通道，商店通道不接受自研包）。
2. 通过「瑰元助手 → 启动应用」填入包名 `com.libiao.slunch` 即可打开。
3. 首次启动后即可在 Slunch 内管理其他应用。

> 注意：OWS 真机安装要求 manifest 带 `icon` 字段，缺失会报 `5005 invalid package`；本项目已内置。

---

## 桌面入口说明（重要）

因为 Slunch 使用独立包名，它**不会**自动占据桌面上的「木鱼」槽位（OWS 桌面菜单硬编码，第三方应用要上桌面必须占位一个已有槽位）。可选方案：

- **从已安装的 PurrLaunch 进入**：如果表上已有占位木鱼的原版 PurrLaunch，它会列出所有已安装应用，从中即可启动 Slunch。
- **让 Slunch 自己占位**：把 `src/manifest.json` 的 `package` 改回 `com.xfaith.woodenfish` 重新构建安装，即可替换桌面木鱼图标；注意这样会与原版 PurrLaunch 互相覆盖，二者只能留一个。
- **调试通道启动**：日常也可以直接用瑰元助手按包名启动。

---

## 目录

```
src/
  manifest.json          应用清单（包名、版本、路由、图标）
  app.js                 应用生命周期、深链路由
  utils.js               设备信息、文件删除/读取等工具函数
  components/msg-box.ux  圆屏确认弹窗
  pages/
    main/                应用列表与启动
    menu/                功能菜单
    sysinfo/             系统信息
    filemanager/         文件管理与 .pkg 安装
    uninstall/           应用卸载
    textviewer/          文本查看
  assets/icon.png        应用图标
docs/                    Glyphix 平台文档（框架 / 组件 / API / 工具链）
pkgs/                    平台软件源清单
releases/                预构建安装包
UNDER-THE-HOOD.md        上游对 Glyphix 平台机制的逆向分析
```

---

## 兼容性

- 目标设备：OPPO Watch S（OWW262，Glyphix OS，466×466 圆屏）。
- 源码基于 Glyphix 平台通用 API，其他圆形 Glyphix 手表可复用，按屏幕尺寸调整安全边距即可。

---

## 许可与致谢

- 本项目基于 [purrrock/PurrLaunch](https://github.com/purrrock/PurrLaunch)（MIT），保留原 `LICENSE`。
- 圆屏与中文适配、包名调整、图标与文档由本项目维护者完成。

---

## 免责声明

仅供自有设备研究与互操作使用。侧载与卸载应用存在风险，请仅在可信来源获取 `.pkg` 文件，并自行承担使用后果。
