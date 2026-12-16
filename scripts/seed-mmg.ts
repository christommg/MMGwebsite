/** CLI wrapper: pnpm seed:mmg [--force] */
import config from '@payload-config'
import { getPayload } from 'payload'

import { importMMG } from '../src/endpoints/mmg-import'

const payload = await getPayload({ config })
try {
  const result = await importMMG(payload, { force: process.argv.includes('--force') || process.env.MMG_FORCE === '1' })
  payload.logger.info(result)
  process.exit(0)
} catch (err) {
  payload.logger.error(err)
  process.exit(1)
}
