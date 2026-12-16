export const dynamic = 'force-static';

import { buildLlmsTxt } from '~/lib/llms';
import { llmsInput } from '~/lib/llms.server';

export async function GET() {
  return new Response(buildLlmsTxt(await llmsInput()), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
