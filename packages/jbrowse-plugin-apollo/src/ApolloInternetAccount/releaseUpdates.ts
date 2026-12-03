const latestReleaseURL =
  'https://api.github.com/repos/GMOD/Apollo3/releases/latest'

function stableVersion(value: unknown) {
  if (typeof value !== 'string') {
    return undefined
  }
  const match = /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(value)
  return match?.slice(1).map(Number)
}

export async function getApolloServerUpdate(
  role: string,
  baseURL: string,
  signal: AbortSignal,
  request = fetch,
) {
  if (role !== 'admin' || signal.aborted) {
    return undefined
  }

  const controller = new AbortController()
  const abort = () => {
    controller.abort()
  }
  signal.addEventListener('abort', abort, { once: true })
  const timeout = setTimeout(abort, 5000)

  try {
    const serverURL = new URL(baseURL)
    if (!serverURL.pathname.endsWith('/')) {
      serverURL.pathname += '/'
    }
    const installed = await request(new URL('health/version', serverURL), {
      signal: controller.signal,
    })
    if (!installed.ok) {
      return undefined
    }
    const { version } = (await installed.json()) as { version?: unknown }
    const current = stableVersion(version)
    if (!current) {
      return undefined
    }

    const latest = await request(latestReleaseURL, {
      signal: controller.signal,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    })
    if (!latest.ok) {
      return undefined
    }
    const { tag_name: tag } = (await latest.json()) as { tag_name?: unknown }
    const published = stableVersion(tag)
    const difference = published?.findIndex((part, i) => part !== current[i])
    if (
      published &&
      difference !== undefined &&
      difference !== -1 &&
      published[difference] > current[difference]
    ) {
      return { installed: current.join('.'), published: published.join('.') }
    }
  } catch {
    // Release availability should not affect an administrator's login.
  } finally {
    clearTimeout(timeout)
    signal.removeEventListener('abort', abort)
  }
  return undefined
}
