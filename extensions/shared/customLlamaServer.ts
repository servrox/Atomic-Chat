/** Local webview preference, deliberately outside imported model and synced engine settings. */
export const CUSTOM_LLAMA_SERVER_KEY =
  'atomic_llamacpp_upstream_custom_executable'

type PreferenceStore = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export function readCustomLlamaServer(
  store: PreferenceStore = localStorage
): string | null {
  return store.getItem(CUSTOM_LLAMA_SERVER_KEY)
}

/** A cancelled native chooser changes nothing. Do not trim paths containing spaces. */
export async function chooseCustomLlamaServer(
  pick: () => Promise<string | string[] | null>,
  store: PreferenceStore = localStorage
): Promise<string | null> {
  const file = await pick()
  if (file === null) return readCustomLlamaServer(store)
  if (
    typeof file !== 'string' ||
    !(/^[a-z]:[\\/].+\.exe$/i.test(file) || /^\/[^/]/.test(file))
  ) {
    throw new Error('Choose a local llama-server executable.')
  }
  store.setItem(CUSTOM_LLAMA_SERVER_KEY, file)
  return file
}

export function useManagedLlamaServer(
  store: PreferenceStore = localStorage
): void {
  store.removeItem(CUSTOM_LLAMA_SERVER_KEY)
}
