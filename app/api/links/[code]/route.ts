
// app/api/links/[code]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { linkStore } from '@/lib/store';

export async function GET(request: NextRequest, { params }: { params: { code: string } }) {
  try {
    const { code } = params;
    const link = await linkStore.getLink(code);
    if (!link) return NextResponse.json({ error: 'Link not found' }, { status: 404 });
    return NextResponse.json(link);
  } catch (err: any) {
    console.error('GET /api/links/:code error', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { code: string } }) {
  try {
    const { code } = params;
    const deleted = await linkStore.deleteLink(code);
    if (!deleted) return NextResponse.json({ error: 'Link not found' }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('DELETE /api/links/:code error', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
