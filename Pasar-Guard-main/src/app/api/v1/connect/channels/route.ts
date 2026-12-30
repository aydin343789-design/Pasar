import { addLocalChannel } from '@/server/connectStore';
import { jsonResponse, optionsResponse, requestOrigin } from '@/server/http';

export const dynamic = 'force-dynamic';

export async function GET() {
  // Telegram channel subscriptions are per-device; never expose channels added by other users.
  return jsonResponse({ ok: true, channels: [] });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as { username?: string };
    const channel = await addLocalChannel(String(body.username || ''), requestOrigin(request));
    return jsonResponse({ ok: true, channel });
  } catch (err) {
    return jsonResponse({ ok: false, error: 'add_failed', message: (err as Error)?.message || 'افزودن کانال انجام نشد.' }, 400);
  }
}

export async function OPTIONS() {
  return optionsResponse();
}
