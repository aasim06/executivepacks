import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { verifyAdminRequest } from '@/lib/adminAuth';

export const dynamic = 'force-dynamic';

const CMS_DATA_PATH = path.join(process.cwd(), 'data', 'siteContent.json');
const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads');

function safeSlug(name: string): string {
  return name
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'card-image';
}

export async function GET() {
  try {
    if (!fs.existsSync(CMS_DATA_PATH)) {
      return NextResponse.json({ ok: true, content: null });
    }
    const raw = fs.readFileSync(CMS_DATA_PATH, 'utf8');
    const content = JSON.parse(raw);
    return NextResponse.json({ ok: true, content });
  } catch {
    return NextResponse.json({ ok: true, content: null });
  }
}

export async function POST(req: NextRequest) {
  const auth = verifyAdminRequest(req);
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const action = body?.action;

    if (action === 'upload-image') {
      const filename = String(body?.filename || 'card.jpg');
      const dataUrl = String(body?.dataUrl || '');
      const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,(.+)$/i);
      if (!match) {
        return NextResponse.json({ ok: false, error: 'Invalid image payload' }, { status: 400 });
      }

      const rawExt = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
      const buffer = Buffer.from(match[2], 'base64');
      if (buffer.length > 6 * 1024 * 1024) {
        return NextResponse.json({ ok: false, error: 'Image exceeds 6MB limit' }, { status: 413 });
      }

      try {
        if (!fs.existsSync(UPLOAD_DIR)) {
          fs.mkdirSync(UPLOAD_DIR, { recursive: true });
        }
        const outName = `${safeSlug(filename)}-${Date.now()}.${rawExt}`;
        const outPath = path.join(UPLOAD_DIR, outName);
        fs.writeFileSync(outPath, buffer);
        return NextResponse.json({
          ok: true,
          url: `/uploads/${outName}`,
          storage: 'server',
        });
      } catch {
        // Read-only hosting fallback (e.g. Vercel serverless): return compressed dataUrl
        return NextResponse.json({
          ok: true,
          url: dataUrl,
          storage: 'inline-fallback',
        });
      }
    }

    if (action === 'save-cms') {
      const content = body?.content;
      if (!content || typeof content !== 'object') {
        return NextResponse.json({ ok: false, error: 'Missing content payload' }, { status: 400 });
      }

      try {
        const dir = path.dirname(CMS_DATA_PATH);
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }
        fs.writeFileSync(CMS_DATA_PATH, JSON.stringify(content, null, 2), 'utf8');
        return NextResponse.json({ ok: true, storage: 'server' });
      } catch {
        return NextResponse.json({ ok: true, storage: 'local-only' });
      }
    }

    return NextResponse.json({ ok: false, error: 'Unknown action' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}
