export const DEBUG_MODE = true;

export function log(tag, message) {
    if (DEBUG_MODE) {
        console.log(`[DEBUG ${tag}] ${message}`);
    }
}

export function err(tag, message) {
    console.error(`[ERROR ${tag}] ${message}`);
}