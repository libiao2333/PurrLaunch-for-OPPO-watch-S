# Slunch

**Slunch**（S + Launch）是一个运行在 **OPPO Watch S（OWW262，Glyphix OS，466×466 圆屏）** 上的第三方启动器与包管理器。

它源自 [purrrock/PurrLaunch](https://github.com/purrrock/PurrLaunch)（MIT），针对 OPPO Watch S 的圆屏与中文环境做了完整适配，并改用独立包名，避免与原版 PurrLaunch 或其他设备上的同包名应用冲突。

---

## 这个项目做了什么

| 改动 | 说明 |
|---|---|
| 圆屏适配 | 以 `designWidth: 410` 重新排布所有页面，左右 44px、上下 84px 安全边距，列表卡片、确认弹窗、系统信息卡都不会被圆形屏幕弧线裁切 |
| 全中文界面 | 首页、菜单、系统信息、卸载、卡片、确认弹窗全部汉化 |
| 独立包名 | `com.libiao.slunch`，不再伪装成 `com.xfaith.woodenfish`，可以和原版共存、不会互相覆盖 |
| 应用更名 | 桌面与应用内名称统一为 **Slunch**，并配套一枚 192×192 图标 |
| ColorOS 17 卡片 | manifest 声明 `widgets`，提供「应用卡片」：显示应用数量与最近 3 个应用，可一键启动或进入完整列表 |
| 应用扫描加固 | `pkg.list` 多条兜底 + 逐包容错，空列表时在界面上给出可点击的诊断提示 |
| 深链支持 | 支持 `app://com.libiao.slunch/pages/xxx` 直接打开指定页面 |

---

## 功能

- **应用列表与启动**：列出所有已安装的第三方应用（按名称排序），点击即启动。
- **ColorOS 17 卡片**：在卡片中心添加「应用卡片」，无需进入应用即可快速启动常用应用。
- **卸载应用**：菜单 → 卸载应用 → 选择应用 → 确认卸载（Slunch 自身不会出现在列表中，避免误删）。
- **系统信息**：设备型号、运行环境、屏幕形状与分辨率、已装应用数、存储空间、内存配置。

> 文件管理与文本查看已移除：OWS 的虚拟目录对第三方应用不可读，保留入口只会误导。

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
3. 安装其他应用同样走瑰元助手或应用商店，装好后会出现在 Slunch 列表里。

> 注意：OWS 真机安装要求 manifest 带 `icon` 字段，缺失会报 `5005 invalid package`；本项目已内置。

---

## 桌面入口说明（重要）

因为 Slunch 使用独立包名，它**不会**自动占据桌面上的「木鱼」槽位（OWS 桌面菜单硬编码，第三方应用要上桌面必须占位一个已有槽位）。可选方案：

- **ColorOS 17 卡片**：安装后到卡片中心添加「应用卡片」，从卡片进入 Slunch 或直接启动应用。
- **从已安装的 PurrLaunch 进入**：如果表上已有占位木鱼的原版 PurrLaunch，它会列出所有已安装应用，从中即可启动 Slunch。
- **让 Slunch 自己占位**：把 `src/manifest.json` 的 `package` 改回 `com.xfaith.woodenfish` 重新构建安装，即可替换桌面木鱼图标；注意这样会与原版 PurrLaunch 互相覆盖，二者只能留一个。
- **调试通道启动**：日常也可以直接用瑰元助手按包名启动。

---

## 应用扫描说明

部分机型对第三方应用的 `@system.package` 可见性有限制。Slunch 的扫描逻辑做了三层兜底：

1. `pkg.list('app')`
2. `pkg.list()`（不带类型，再按 `manifest.type` 过滤表盘）
3. 每个包的 `getInfo` 独立容错，失败时仍用包名占位

如果列表为空，首页会显示「未发现应用 / 包列表为空」并支持轻触重试，系统信息页也能看到包数量，方便判断是接口不可见还是过滤问题。

---

## 目录

```
src/
  manifest.json          应用清单（包名、版本、路由、图标、卡片）
  app.js                 应用生命周期、深链路由
  utils.js               设备信息与日志工具
  common/apps.js         应用扫描（pkg.list 多层兜底）
  components/msg-box.ux  圆屏确认弹窗
  pages/
    main/                应用列表与启动
    menu/                功能菜单
    sysinfo/             系统信息
    uninstall/           应用卸载
    card/                ColorOS 17 应用卡片
  assets/
    icon.png             应用图标
    card_preview.png     卡片预览图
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
