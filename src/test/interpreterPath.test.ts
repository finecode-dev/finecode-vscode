import * as assert from 'assert';
import * as path from 'node:path';
import { resolveDevWorkspacePythonPath } from '../interpreterPath';

// The map and realpath parameters are new in this change; the cast keeps this
// file compiling both before (two parameters) and after (four parameters) so
// the red run fails on the changed assertions, not on a binding error.
type Resolver = (
    workspacePath: string,
    configuredPath: string,
    interpreterMap?: Record<string, string>,
    realpath?: (p: string) => string,
) => string;
const resolve = resolveDevWorkspacePythonPath as Resolver;
const identity = (p: string): string => p;

suite('interpreterPath', () => {
    test('unset setting keeps today lookup', () => {
        const got = resolve('/ws/proj', '');
        if (process.platform === 'win32') {
            assert.strictEqual(
                got,
                path.join('/ws/proj', '.venvs', 'dev_workspace', 'Scripts', 'python.exe'),
            );
        } else {
            assert.strictEqual(
                got,
                path.join('/ws/proj', '.venvs', 'dev_workspace', 'bin', 'python'),
            );
        }
    });

    test('set path wins for every folder', () => {
        const configured = '/mount/envs/.venvs/dev_workspace/bin/python';
        assert.strictEqual(resolve('/ws/a', configured), configured);
        assert.strictEqual(resolve('/ws/b', configured), configured);
    });

    test('win32 branch unchanged', () => {
        const descriptor = Object.getOwnPropertyDescriptor(process, 'platform');
        Object.defineProperty(process, 'platform', { value: 'win32' });
        try {
            assert.strictEqual(
                resolve('C:\\ws', ''),
                path.join('C:\\ws', '.venvs', 'dev_workspace', 'Scripts', 'python.exe'),
            );
        } finally {
            if (descriptor) {
                Object.defineProperty(process, 'platform', descriptor);
            }
        }
    });

    test('longest prefix wins over a shorter key', () => {
        const map = {
            '/ws': '/envs/ws/bin/python',
            '/ws/proj': '/envs/proj/bin/python',
        };
        assert.strictEqual(resolve('/ws/proj', '', map, identity), '/envs/proj/bin/python');
    });

    test('ws1 does not match ws10', () => {
        const map = { '/ws/ws1': '/envs/ws1/bin/python' };
        const configured = '/configured/bin/python';
        assert.strictEqual(resolve('/ws/ws10', configured, map, identity), configured);
    });

    test('subfolder of source uses the workspace entry', () => {
        const map = { '/ws/proj': '/envs/proj/bin/python' };
        assert.strictEqual(
            resolve('/ws/proj/sub/dir', '', map, identity),
            '/envs/proj/bin/python',
        );
    });

    test('symlinked folder resolved through realpath', () => {
        const map = { '/real/proj': '/envs/proj/bin/python' };
        const realpath = (p: string): string =>
            p === '/link/proj' || p.startsWith('/link/proj/') ? p.replace('/link/proj', '/real/proj') : p;
        assert.strictEqual(resolve('/link/proj', '', map, realpath), '/envs/proj/bin/python');
    });

    test('folder under no key uses the string, then .venvs', () => {
        const map = { '/ws/other': '/envs/other/bin/python' };
        const configured = '/configured/bin/python';
        assert.strictEqual(resolve('/ws/proj', configured, map, identity), configured);
        assert.strictEqual(
            resolve('/ws/proj', '', map, identity),
            path.join('/ws/proj', '.venvs', 'dev_workspace', 'bin', 'python'),
        );
    });

    test('map entry wins over the string setting', () => {
        const map = { '/ws/proj': '/envs/proj/bin/python' };
        assert.strictEqual(
            resolve('/ws/proj', '/configured/bin/python', map, identity),
            '/envs/proj/bin/python',
        );
    });
});
