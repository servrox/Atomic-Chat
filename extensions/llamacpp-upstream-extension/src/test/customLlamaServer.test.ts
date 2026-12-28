import { describe, expect, it, vi } from 'vitest'
import {
  chooseCustomLlamaServer,
  readCustomLlamaServer,
  useManagedLlamaServer,
} from '../../../shared/customLlamaServer'
import {
  createCoreRuntime,
  type Invoke,
} from '../../../shared/atomicCoreRuntime'

function storage() {
  const values = new Map<string, string>()
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value)
    },
    removeItem: (key: string) => {
      values.delete(key)
    },
  }
}

describe('machine-local llama-server selection', () => {
  it.each([
    'C:\\Local Engines\\llama-server.exe',
    '/opt/local builds/llama-server',
  ])(
    'keeps the exact selected path and restores the managed build: %s',
    async (path) => {
      const store = storage()
      expect(readCustomLlamaServer(store)).toBeNull()
      await expect(
        chooseCustomLlamaServer(async () => path, store)
      ).resolves.toBe(path)
      expect(readCustomLlamaServer(store)).toBe(path)
      await expect(
        chooseCustomLlamaServer(async () => null, store)
      ).resolves.toBe(path)
      useManagedLlamaServer(store)
      expect(readCustomLlamaServer(store)).toBeNull()
    }
  )

  it.each([
    'relative/llama-server',
    '',
    'C:\\local\\script.cmd',
    '//server/share/llama-server',
    ['one', 'two'],
  ])(
    'rejects invalid chooser results without replacing a previous choice: %s',
    async (path) => {
      const store = storage()
      await chooseCustomLlamaServer(async () => '/local/llama-server', store)
      await expect(
        chooseCustomLlamaServer(async () => path, store)
      ).rejects.toThrow('local llama-server')
      expect(readCustomLlamaServer(store)).toBe('/local/llama-server')
    }
  )

  it('uses only the explicit upstream load option, not model metadata', async () => {
    const invoke = vi.fn(async () => ({ session: { pid: 42 }, created: true }))
    const upstream = createCoreRuntime('llamacpp-upstream', invoke as Invoke)
    const fork = createCoreRuntime('llamacpp', invoke as Invoke)
    const settings = { exePath: '/untrusted', ctx_size: 4096 }
    await upstream.load('demo', { settings })
    expect(invoke.mock.calls[0]).toEqual([
      'atomic_core_call',
      {
        method: 'POST',
        path: '/models/llamacpp-upstream/demo/load',
        body: { overrides: settings },
      },
    ])
    await upstream.load('demo', {
      settings,
      customExecutable: '/my local/llama-server',
    })
    expect(invoke.mock.calls[1]).toEqual([
      'atomic_core_call',
      {
        method: 'POST',
        path: '/models/llamacpp-upstream/demo/load',
        body: {
          overrides: settings,
          exePath: '/my local/llama-server',
          versionBackend: 'custom/llama-server',
        },
      },
    ])
    await fork.load('demo', { customExecutable: '/my local/llama-server' })
    expect(invoke.mock.calls[2]).toEqual([
      'atomic_core_call',
      {
        method: 'POST',
        path: '/models/llamacpp/demo/load',
        body: {},
      },
    ])
  })
})
