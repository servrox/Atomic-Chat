import { useState } from 'react'
import { CardItem } from '@/containers/Card'
import { Button } from '@/components/ui/button'
import { useServiceHub } from '@/hooks/useServiceHub'
import { toast } from 'sonner'
import {
  chooseCustomLlamaServer,
  readCustomLlamaServer,
  useManagedLlamaServer,
} from '../../../../extensions/shared/customLlamaServer'

export function CustomLlamaServerSetting({ disabled }: { disabled: boolean }) {
  const serviceHub = useServiceHub()
  const [selected, setSelected] = useState(readCustomLlamaServer)
  const [choosing, setChoosing] = useState(false)

  async function choose() {
    setChoosing(true)
    try {
      setSelected(
        await chooseCustomLlamaServer(() =>
          serviceHub.dialog().open({
            multiple: false,
            directory: false,
            ...(IS_WINDOWS
              ? { filters: [{ name: 'Executables', extensions: ['exe'] }] }
              : {}),
          })
        )
      )
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Could not save the selected executable.'
      )
    } finally {
      setChoosing(false)
    }
  }

  function restore() {
    try {
      useManagedLlamaServer()
      setSelected(null)
    } catch {
      toast.error('Could not restore the managed backend preference.')
    }
  }

  return (
    <CardItem
      title="Custom llama-server"
      column
      description={
        <>
          <span className="block">
            Choose only a local executable you trust. Applies on the next model
            load; unload the current model first. Atomic Chat does not install
            or update this executable.
          </span>
          <span className="mt-1 block break-all" title={selected ?? undefined}>
            {selected ?? 'Using the managed backend'}
          </span>
        </>
      }
      actions={
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            disabled={disabled || choosing}
            onClick={() => void choose()}
          >
            Choose executable…
          </Button>
          {selected !== null && (
            <Button
              variant="outline"
              disabled={disabled || choosing}
              onClick={restore}
            >
              Use managed backend
            </Button>
          )}
        </div>
      }
    />
  )
}
