import fs from 'fs';
import { $try } from '@sidekick-coder/zenith-kit/shared';

export async function direntExists(path: string) {
    return fs.promises.access(path, fs.constants.F_OK)
        .then(() => true)
        .catch(() => false);
}

export async function fileExists(filePath: string) {
    const [error, stats] = await $try(() => fs.promises.stat(filePath));

    if (error) {
        return false;
    }

    return stats.isFile();
}

export async function directoryExists(dirPath: string) {
    const [error, stats] = await $try(() => fs.promises.stat(dirPath));

    if (error) {
        return false;
    }

    return stats.isDirectory();
}
