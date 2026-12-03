import * as assert from 'assert';
import * as path from 'node:path';
import { resolveDevWorkspacePythonPath } from '../interpreterPath';

suite('interpreterPath', () => {
    test('unset setting keeps today lookup', () => {
        const got = resolveDevWorkspacePythonPath('/ws/proj', '');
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
        assert.strictEqual(resolveDevWorkspacePythonPath('/ws/a', configured), configured);
        assert.strictEqual(resolveDevWorkspacePythonPath('/ws/b', configured), configured);
    });

    test('win32 branch unchanged', () => {
        const descriptor = Object.getOwnPropertyDescriptor(process, 'platform');
        Object.defineProperty(process, 'platform', { value: 'win32' });
        try {
            assert.strictEqual(
                resolveDevWorkspacePythonPath('C:\\ws', ''),
                path.join('C:\\ws', '.venvs', 'dev_workspace', 'Scripts', 'python.exe'),
            );
        } finally {
            if (descriptor) {
                Object.defineProperty(process, 'platform', descriptor);
            }
        }
    });
});
