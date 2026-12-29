import { NextRequest, NextResponse } from "next/server";
import { isBotUserAgent } from "../../../../../lib/botUserAgent";

const BACKEND_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // Botlar, kimliksiz istekler ve başka sitelerden tetiklenen istekler sayılmaz.
  // (Sec-Fetch-Site göndermeyen eski tarayıcılar engellenmez.)
  const fetchSite = request.headers.get("sec-fetch-site");
  if (
    isBotUserAgent(request.headers.get("user-agent")) ||
    (fetchSite !== null && fetchSite !== "same-origin")
  ) {
    return NextResponse.json({ counted: false });
  }

  try {
    const { id } = await params;

    const response = await fetch(`${BACKEND_URL}/posts/${id}/view`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error("Failed to increment view count");
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error incrementing view count:", error);
    return NextResponse.json(
      { error: "Failed to increment view count" },
      { status: 500 }
    );
  }
}
