import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { validateOutboundUrl } from "@/lib/security/outbound";

function renderFriendly404(message: string): NextResponse {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Offer Not Found | KartCompare</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; margin: 0; padding: 3rem 1.5rem; background: #f8fafc; color: #0f172a; }
    main { max-width: 32rem; margin: 0 auto; background: #fff; border: 1px solid #e2e8f0; border-radius: 1rem; padding: 2rem; }
    h1 { margin-top: 0; font-size: 1.25rem; }
    p { color: #475569; line-height: 1.5; }
    a { display: inline-block; margin-top: 1rem; padding: 0.625rem 1rem; background: #0369a1; color: #fff; text-decoration: none; border-radius: 0.5rem; font-weight: 600; font-size: 0.875rem; }
  </style>
</head>
<body>
  <main>
    <h1>Store link not found (404)</h1>
    <p>${message}</p>
    <a href="/">Back to KartCompare</a>
  </main>
</body>
</html>`;

  return new NextResponse(html, {
    status: 404,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ offerId: string }> }
) {
  const { offerId } = await context.params;
  if (!offerId || offerId.length > 128) {
    return renderFriendly404("The requested offer link is invalid or has expired.");
  }

  const offer = await prisma.offer.findUnique({
    where: { id: offerId },
    select: { id: true, storeName: true, url: true, hidden: true },
  });

  if (!offer || offer.hidden) {
    return renderFriendly404("This offer is no longer available or does not exist.");
  }

  const safeUrl = validateOutboundUrl(offer.url);
  if (!safeUrl) {
    return renderFriendly404("This offer does not have an approved store destination link.");
  }

  // Record only offerId, storeName, and clickedAt. No IP address or user ID.
  await prisma.clickEvent.create({
    data: {
      offerId: offer.id,
      storeName: offer.storeName,
    },
  });

  return NextResponse.redirect(safeUrl, { status: 302 });
}
