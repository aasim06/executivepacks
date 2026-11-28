import { NextRequest, NextResponse } from 'next/server';
import { getBaileysState, sendBaileysMediaMessage } from '@/lib/baileysManager';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const OFFICIAL_FACTORY_WHATSAPP = '923373714845';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const {
      to = OFFICIAL_FACTORY_WHATSAPP,
      productImage,
      caption,
      artworkDataUrl,
    } = body as {
      to?: string;
      productImage?: string;
      caption?: string;
      artworkDataUrl?: string;
    };

    const state = await getBaileysState();
    if (state.status !== 'connected') {
      return NextResponse.json({
        success: false,
        connected: false,
        message: 'WhatsApp Web Gateway is not linked in Admin; falling back to client wa.me + clipboard photo.',
      });
    }

    if (!productImage || !caption) {
      return NextResponse.json(
        { success: false, connected: true, error: 'Missing productImage or caption.' },
        { status: 400 }
      );
    }

    const result = await sendBaileysMediaMessage(to, productImage, caption);

    if (artworkDataUrl && artworkDataUrl.startsWith('data:image/')) {
      await sendBaileysMediaMessage(
        to,
        artworkDataUrl,
        'Customer Uploaded Brand Logo / Artwork Reference'
      );
    }

    return NextResponse.json({ ...result, connected: true });
  } catch (error) {
    return NextResponse.json(
      { success: false, connected: false, error: String(error) },
      { status: 500 }
    );
  }
}
