import { handleAsk } from '@/lib/handlers/ask';
import { createLimiter } from '@/lib/ratelimit';
import { getSiteData } from '@/lib/site-data';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request): Promise<Response> {
  return handleAsk(request, {
    site: getSiteData(),
    env: process.env,
    limiter: createLimiter(process.env),
  });
}
