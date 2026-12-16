import configPromise from '@payload-config'
import { headers } from 'next/headers'
import { getPayload } from 'payload'

import { importMMG } from '@/endpoints/mmg-import'

/**
 * One-off content import for hosting without a shell.
 * Log in to /admin first, then open /next/import/?start=1 (add &force=1 to replace
 * existing content). The import runs in the background because it downloads ~200
 * images; reload /next/import/ to see its progress.
 */
let state: { status: 'idle' | 'running' | 'done' | 'failed'; result?: unknown; error?: string; startedAt?: string } = {
  status: 'idle',
}

export async function GET(req: Request) {
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) return new Response('Log in to /admin first.', { status: 401 })

  const params = new URL(req.url).searchParams
  if (params.get('start') === '1' && state.status !== 'running') {
    state = { status: 'running', startedAt: new Date().toISOString() }
    importMMG(payload, { force: params.get('force') === '1' })
      .then((result) => (state = { ...state, status: 'done', result }))
      .catch((err: Error) => {
        payload.logger.error(err)
        state = { ...state, status: 'failed', error: err.message }
      })
  }
  return Response.json(state)
}
