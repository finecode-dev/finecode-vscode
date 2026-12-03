import * as path from 'node:path';

/**
 * Absolute path of the workspace's dev_workspace interpreter.
 *
 * A `finecode.devWorkspacePythonPaths` entry whose key is the longest
 * path-boundary prefix of the real path of `workspacePath` wins; otherwise a
 * non-empty `finecode.devWorkspacePythonPath` setting is used; otherwise
 * in-source lookup applies. Deliberately free of the `vscode` import so unit
 * tests can cover the choice without a VS Code instance.
 */
export function resolveDevWorkspacePythonPath(
    workspacePath: string,
    configuredPath: string,
    interpreterMap: Record<string, string> = {},
    realpath: (p: string) => string = (p) => p,
): string {
    const resolved = realpath(workspacePath);
    let bestKey: string | undefined;
    for (const key of Object.keys(interpreterMap)) {
        if (resolved === key || resolved.startsWith(key + path.sep)) {
            if (bestKey === undefined || key.length > bestKey.length) {
                bestKey = key;
            }
        }
    }
    if (bestKey !== undefined) {
        return interpreterMap[bestKey];
    }
    if (configuredPath !== '') {
        return configuredPath;
    }
    if (process.platform === 'win32') {
        return path.join(workspacePath, '.venvs', 'dev_workspace', 'Scripts', 'python.exe');
    }
    return path.join(workspacePath, '.venvs', 'dev_workspace', 'bin', 'python');
}
