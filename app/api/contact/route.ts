import { handleContact } from '@/lib/handlers/contact';
import { createLimiter } from '@/lib/ratelimit';
import { getSiteData } from '@/lib/site-data';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request): Promise<Response> {
  return handleContact(request, {
    toEmail: getSiteData().contact.email,
    env: process.env,
    limiter: createLimiter(process.env),
  });
}
