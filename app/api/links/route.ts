
import { NextRequest, NextResponse } from 'next/server';
import { linkStore } from '@/lib/store';
import { isValidUrl, isValidCode } from '@/lib/validation';
import { CreateLinkRequest } from '@/types/link';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { targetUrl, customCode } = body;

    if (!targetUrl || typeof targetUrl !== "string") {
      return NextResponse.json(
        { error: "targetUrl is required" },
        { status: 400 }
      );
    }

    // create link in DB (this returns full stats)
    const link = await linkStore.createLink(targetUrl, customCode);

    const baseUrl = request.nextUrl.origin;

    // respond with full details + shortUrl
    return NextResponse.json(
      {
        code: link.code,
        targetUrl: link.targetUrl,
        shortUrl: `${baseUrl}/${link.code}`,
        totalClicks: link.totalClicks,
        createdAt: link.createdAt,
        lastClickedAt: link.lastClickedAt,
      },
      { status: 201 }
    );
  } catch (err: any) {
    if (err.message === "Code already exists") {
      return NextResponse.json(
        { error: "Code already exists" },
        { status: 409 }
      );
    }

    console.error("POST /api/links error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}


// GET /api/links - Get all links
export async function GET() {
  try {
    const links = await linkStore.getAllLinks();
    return NextResponse.json(links);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
  
}