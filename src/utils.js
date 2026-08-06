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
 * Получение информации об устройстве.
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
                                envType: "PC Emulator",
                                sysModel: "Emulator (" + (info.model || "Generic") + ")"
                            });
                        } else {
                            resolve({
                                sysModel: info.model || info.deviceName || info.brand || "DT Watch",
                                envType: "Hardware Watch"
                            });
                        }
                    },
                    fail: (data, code) => {
                        err("UTILS", `getInfo failed: ${code}`);
                        resolve({
                            envType: "Unknown",
                            sysModel: "Unknown"
                        });
                    }
                });
            } else {
                resolve({
                    envType: "Unknown",
                    sysModel: "Unknown"
                });
            }
        } catch (e) {
            err("UTILS", "getInfo exception: " + e);
            resolve({
                envType: "Unknown",
                sysModel: "Unknown"
            });
        }
    });
}

/**
 * Безопасное удаление файла.
 * Выполнение изолировано от реактивного контекста UI-потока.
 */
export function safeDeleteFile(uri) {
    return new Promise((resolve) => {
        // ПРИНУДИТЕЛЬНО приводим к примитиву, чтобы избежать краша C++ JSI
        const safeUri = String(uri);
        log("UTILS", `Executing safe delete for: ${safeUri}`);

        // Даем UI-потоку 50мс на перерисовку DOM (закрытие диалогов)
        setTimeout(() => {
            try {
                file.remove({ uri: safeUri });
                log("UTILS", "Core API: file.remove executed");
            } catch (e) {
                err("UTILS", "Core API throw: " + e);
            }
            // Аппаратный барьер: 800мс на сброс таблиц FAT перед ответом
            setTimeout(resolve, 800);
        }, 50);
    });
}

/**
 * Безопасное чтение текстовых файлов.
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
                    resolve(`Read Error: ${code}`);
                }
            });
        } catch (e) {
            resolve(`API Error: ${e}`);
        }
    });
}