import configPromise from '@payload-config'
import { revalidatePath, revalidateTag } from 'next/cache'
import { headers } from 'next/headers'
import { getPayload } from 'payload'

import { importSteps, resetBatch } from '@/endpoints/mmg-import'

/**
 * Content import for hosting without a shell. Log in to /admin, then open /next/import/.
 * The page runs the import one small step per request (each well under the host's
 * request time limit) and shows progress. Steps skip anything already imported, so it
 * is safe to reload and run again.
 * GET shows the page. The page then POSTs (same-origin only, so another site can't
 * trigger an import or a delete through a logged-in admin's browser):
 *   ?step=N   run one step
 *   ?refresh=1 clear the page cache only
 *   ?reset=1   delete a batch of imported pages, posts, portfolio and media
 */
export const dynamic = 'force-dynamic'

const refresh = () => {
  for (const tag of [
    'global_header',
    'global_footer',
    'global_siteSettings',
    'pages-sitemap',
    'posts-sitemap',
  ])
    revalidateTag(tag, 'max')
  revalidatePath('/', 'layout')
}

const page = (
  total: number,
) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Import MMG content</title>
<style>body{font:16px system-ui;max-width:640px;margin:40px auto;padding:0 16px}button{font-size:16px;padding:10px 20px;background:#ffe300;border:0;cursor:pointer}#log{white-space:pre-wrap;background:#f5f5f5;padding:12px;margin-top:16px;max-height:60vh;overflow:auto}</style></head>
<body><h1>Import Monster Media Group content</h1><p>${total} steps. Keep this tab open until it says Done.</p>
<button id="go">Start import</button> <button id="reset" style="background:#eee">Delete imported content and start again</button><div id="log"></div>
<script>
const log=document.getElementById('log');const add=t=>{log.textContent+=t+'\\n';log.scrollTop=log.scrollHeight};
document.getElementById('go').onclick=async e=>{e.target.disabled=true;
for(let i=0;i<${total};i++){let ok=false;for(let a=0;a<3&&!ok;a++){try{const r=await fetch('?step='+i,{method:'POST',cache:'no-store'});const j=await r.json();if(!r.ok)throw new Error(j.error||r.status);add((i+1)+'/${total} '+j.label);ok=true}catch(err){add('  retrying step '+(i+1)+': '+err.message)}}
if(!ok){add('Stopped. Reload the page and press Start again: finished steps are skipped.');return}}
await fetch('?refresh=1',{method:'POST',cache:'no-store'});add('Done. Open the homepage.');};
document.getElementById('reset').onclick=async e=>{if(!confirm('Delete all pages, posts, portfolio items and images, then import them again?'))return;e.target.disabled=true;
for(let n=0;n<200;n++){let j;try{const r=await fetch('?reset=1',{method:'POST',cache:'no-store'});j=await r.json();if(!r.ok)throw new Error(j.error||r.status)}catch(err){add('  retrying delete: '+err.message);continue}
add('Deleted '+j.deleted+', '+j.remaining+' left');if(j.remaining===0){add('All cleared. Importing again...');document.getElementById('go').click();return}}
add('Stopped. Reload the page and try again.');};
</script></body></html>`

const getUser = async () => {
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers: await headers() })
  return { payload, user }
}

export async function GET() {
  const { user } = await getUser()
  if (!user) return new Response('Log in to /admin first, then reload this page.', { status: 401 })
  return new Response(page(importSteps.length), {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  })
}

export async function POST(req: Request) {
  // Browsers send Sec-Fetch-Site; anything but same-origin is refused. (Payload's CSRF
  // allowlist also ignores the login cookie on requests from other sites.)
  const site = req.headers.get('sec-fetch-site')
  if (site !== 'same-origin') {
    return Response.json({ error: 'Cross-site request refused' }, { status: 403 })
  }
  const { payload, user } = await getUser()
  if (!user) return Response.json({ error: 'Log in to /admin first' }, { status: 401 })

  const params = new URL(req.url).searchParams
  if (params.get('refresh') === '1') {
    refresh()
    return Response.json({ refreshed: true })
  }
  if (params.get('reset') === '1') {
    try {
      return Response.json(await resetBatch(payload))
    } catch (err) {
      payload.logger.error(err)
      return Response.json({ error: (err as Error).message }, { status: 500 })
    }
  }
  const step = importSteps[Number(params.get('step'))]
  if (!step) return Response.json({ error: 'No such step' }, { status: 400 })
  try {
    await step.run(payload)
    return Response.json({ ok: true, label: step.label })
  } catch (err) {
    payload.logger.error(err)
    return Response.json({ error: (err as Error).message, label: step.label }, { status: 500 })
  }
}
