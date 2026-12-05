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
