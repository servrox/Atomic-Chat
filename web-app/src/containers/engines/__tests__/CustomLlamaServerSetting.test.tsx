import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { seedServiceHub, resetServiceHubStore } from '@/test/service-hub'
import { CustomLlamaServerSetting } from '../CustomLlamaServerSetting'
import {
  readCustomLlamaServer,
  useManagedLlamaServer,
} from '../../../../../extensions/shared/customLlamaServer'

afterEach(() => {
  useManagedLlamaServer()
  resetServiceHubStore()
})

describe('CustomLlamaServerSetting', () => {
  it('uses the native picker, preserves cancellation and persists across a fresh mount', async () => {
    const path = '/opt/Local Engines/llama-server'
    const open = vi.fn().mockResolvedValueOnce(path).mockResolvedValueOnce(null)
    seedServiceHub({ dialog: { open, save: vi.fn() } })
    const user = userEvent.setup()
    const { unmount } = render(<CustomLlamaServerSetting disabled={false} />)

    expect(screen.getByText('Using the managed backend')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Choose executable…' }))
    expect(open).toHaveBeenCalledWith({ multiple: false, directory: false })
    expect(await screen.findByText(path)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Choose executable…' }))
    expect(readCustomLlamaServer()).toBe(path)

    unmount()
    render(<CustomLlamaServerSetting disabled={false} />)
    expect(screen.getByText(path)).toBeInTheDocument()
    await user.click(
      screen.getByRole('button', { name: 'Use managed backend' })
    )
    expect(readCustomLlamaServer()).toBeNull()
    expect(screen.getByText('Using the managed backend')).toBeInTheDocument()
  })

  it('does not open a picker while the model is loading or stopping', async () => {
    const open = vi.fn()
    seedServiceHub({ dialog: { open, save: vi.fn() } })
    render(<CustomLlamaServerSetting disabled />)
    expect(
      screen.getByRole('button', { name: 'Choose executable…' })
    ).toBeDisabled()
    expect(open).not.toHaveBeenCalled()
  })
})
