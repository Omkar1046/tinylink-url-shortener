import { NextRequest, NextResponse } from 'next/server';
import { linkStore } from '@/lib/store';

// GET /:code - Redirect to target URL
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> | { code: string } }
) {
  try {
    // Handle both sync and async params (Next.js 14+)
    const resolvedParams = params instanceof Promise ? await params : params;
    const { code } = resolvedParams;
    const link = linkStore.getLink(code);

    if (!link) {
      return NextResponse.json(
        { error: 'Link not found' },
        { status: 404 }
      );
    }

    // Increment click count
    linkStore.incrementClick(code);

    // Perform 302 redirect
    const resolvedLink = link instanceof Promise ? await link : link;
    if (!resolvedLink || !resolvedLink.targetUrl) {
      return NextResponse.json(
      { error: 'Target URL not found' },
      { status: 404 }
      );
    }
    return NextResponse.redirect(resolvedLink.targetUrl, { status: 302 });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

