import file from '@system.file';

export const DEBUG_MODE = true;

export function log(tag, message) {
    if (DEBUG_MODE) {
        console.log(`[DEBUG ${tag}] ${message}`);
    }
}

export function err(tag, message) {
    console.error(`[ERROR ${tag}] ${message}`);
}

/**
 * 获取设备信息。
 */
export function getDeviceInfo(device) {
    return new Promise((resolve) => {
        try {
            if (device && typeof device.getInfo === 'function') {
                device.getInfo({
                    success: (info) => {
                        const product = (info.product || '').toLowerCase();
                        const deviceName = (info.deviceName || info.model || '').toLowerCase();
                        if (product === 'emulator' || deviceName === 'emulator') {
                            resolve({
                                envType: "PC 模拟器",
                                sysModel: "模拟器（" + (info.model || "通用") + "）"
                            });
                        } else {
                            resolve({
                                sysModel: info.model || info.deviceName || info.brand || "Glyphix 手表",
                                envType: "硬件手表"
                            });
                        }
                    },
                    fail: (data, code) => {
                        err("UTILS", `getInfo 失败：${code}`);
                        resolve({
                            envType: "unknown",
                            sysModel: "未知设备"
                        });
                    }
                });
            } else {
                resolve({
                    envType: "unknown",
                    sysModel: "未知设备"
                });
            }
        } catch (e) {
            err("UTILS", "getInfo 异常：" + e);
            resolve({
                envType: "unknown",
                sysModel: "未知设备"
            });
        }
    });
}

/**
 * 安全删除文件：从响应式上下文中隔离，避免阻塞 UI。
 */
export function safeDeleteFile(uri) {
    return new Promise((resolve) => {
        // 强制转成原始字符串，避免 C++ JSI 崩溃
        const safeUri = String(uri);
        log("UTILS", `执行删除：${safeUri}`);

        // 给 UI 线程 50ms 重绘时间（关闭弹窗）
        setTimeout(() => {
            try {
                file.remove({ uri: safeUri });
                log("UTILS", "file.remove 已执行");
            } catch (e) {
                err("UTILS", "file.remove 异常：" + e);
            }
            // 等待 800ms，让 FAT 表落盘后再继续
            setTimeout(resolve, 800);
        }, 50);
    });
}

/**
 * 安全读取文本文件。
 */
export function safeReadText(uri) {
    return new Promise((resolve) => {
        const safeUri = String(uri);
        try {
            file.readText({
                uri: safeUri,
                success: (data) => {
                    resolve((data && data.text !== undefined) ? data.text : (typeof data === 'string' ? data : JSON.stringify(data)));
                },
                fail: (data, code) => {
                    resolve(`读取失败：${code}`);
                }
            });
        } catch (e) {
            resolve(`接口异常：${e}`);
        }
    });
}