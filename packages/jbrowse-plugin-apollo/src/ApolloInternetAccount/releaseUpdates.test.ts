import { describe, expect, it, jest } from '@jest/globals'

import { getApolloServerUpdate } from './releaseUpdates'

const baseURL = 'https://apollo.example.test/'
const signal = new AbortController().signal

function jsonResponse(data: Record<string, string>) {
  return new Response(JSON.stringify(data), {
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('Apollo server updates', () => {
  it('reports a newer public release without sharing credentials or referrer', async () => {
    const request = jest
      .fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse({ version: '1.9.0' }))
      .mockResolvedValueOnce(jsonResponse({ tag_name: 'v1.10.0' }))

    await expect(
      getApolloServerUpdate('admin', baseURL, signal, request),
    ).resolves.toEqual({ installed: '1.9.0', published: '1.10.0' })
    expect(request.mock.calls[0]?.[0]).toEqual(
      new URL('health/version', baseURL),
    )
    expect(request.mock.calls[1]).toEqual([
      'https://api.github.com/repos/GMOD/Apollo3/releases/latest',
      expect.objectContaining({
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
      }),
    ])
  })

  it.each(['user', 'readOnly', 'none'])(
    'does not look up releases for %s',
    async (role) => {
      const request = jest.fn<typeof fetch>()

      await expect(
        getApolloServerUpdate(role, baseURL, signal, request),
      ).resolves.toBeUndefined()
      expect(request).not.toHaveBeenCalled()
    },
  )

  it.each(['v1.9.0', 'v1.8.0', 'v2.0.0-rc.1', 'invalid'])(
    'does not notify for release tag %s',
    async (tag) => {
      const request = jest
        .fn<typeof fetch>()
        .mockResolvedValueOnce(jsonResponse({ version: '1.9.0' }))
        .mockResolvedValueOnce(jsonResponse({ tag_name: tag }))

      await expect(
        getApolloServerUpdate('admin', baseURL, signal, request),
      ).resolves.toBeUndefined()
    },
  )

  it('resolves the version endpoint within an Apollo subpath', async () => {
    const request = jest
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(null, { status: 404 }))

    await getApolloServerUpdate('admin', `${baseURL}apollo`, signal, request)
    expect(request.mock.calls[0]?.[0]).toEqual(
      new URL('apollo/health/version', baseURL),
    )
  })

  it('cancels an update check when the account is destroyed', async () => {
    const controller = new AbortController()
    const request = jest.fn<typeof fetch>(
      (_url, options) =>
        new Promise((_resolve, reject) => {
          options?.signal?.addEventListener('abort', () => {
            reject(new Error('aborted'))
          })
        }),
    )

    const result = getApolloServerUpdate(
      'admin',
      baseURL,
      controller.signal,
      request,
    )
    controller.abort()
    await expect(result).resolves.toBeUndefined()
    expect(request).toHaveBeenCalledTimes(1)
  })

  it('leaves the login alone when release lookup fails', async () => {
    const request = jest
      .fn<typeof fetch>()
      .mockRejectedValue(new Error('offline'))

    await expect(
      getApolloServerUpdate('admin', baseURL, signal, request),
    ).resolves.toBeUndefined()
  })
})
