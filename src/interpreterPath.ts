import * as path from 'node:path';

/**
 * Absolute path of the workspace's dev_workspace interpreter.
 *
 * A non-empty `finecode.devWorkspacePythonPath` setting wins and is used for
 * every folder (managed workspaces); otherwise in-source lookup
 * applies. Deliberately free of the `vscode` import so unit tests can cover
 * the choice without a VS Code instance.
 */
export function resolveDevWorkspacePythonPath(
    workspacePath: string,
    configuredPath: string,
): string {
    if (configuredPath !== '') {
        return configuredPath;
    }
    if (process.platform === 'win32') {
        return path.join(workspacePath, '.venvs', 'dev_workspace', 'Scripts', 'python.exe');
    }
    return path.join(workspacePath, '.venvs', 'dev_workspace', 'bin', 'python');
}
