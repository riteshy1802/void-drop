import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import { uploadLimit, retrieveLimit } from "./lib/rateLimit";
import { nanoid } from "nanoid";

const BOT_KEYWORDS = [
  "bot",
  "crawl",
  "spider",
  "python",
  "curl",
  "wget",
  "postman",
  "scoutjet",
];

export async function middleware(req: NextRequest) {
    console.log("Running Middleware");
    const userAgent = req.headers.get("user-agent")?.toLowerCase() || "";
    const forwarded = req.headers.get("x-forwarded-for");
    const ip = forwarded?.split(",")[0]?.trim() || "127.0.0.1";
  
    // 1. Bot Check
    if (BOT_KEYWORDS.some(keyword => userAgent.includes(keyword))) {
      return NextResponse.json({ message: "Automated traffic not allowed." }, { status: 403 });
    }
  
    // 2. Cookie / SID Logic
    let sid = req.cookies.get("void_sid")?.value;
    let isNewSid = false;
  
    if (!sid) {
      sid = nanoid(16);
      isNewSid = true;
    }
  
    const { pathname } = req.nextUrl;
  
    // 3. Rate Limiting Logic
    if (pathname.startsWith("/api/sender") || pathname.startsWith("/get-file")) {
      const isUpload = pathname.startsWith("/api/sender");
      const limiter = isUpload ? uploadLimit : retrieveLimit;
  
      // Check IP first (The "Shield")
      const ipResult = await limiter.limit(`ip:${ip}`);
      if (!ipResult.success) {
        return NextResponse.json({ message: "Too many requests. Please try again later." }, { status: 429 });
      }
  
      // Check SID (The "User Tracking")
      const sidResult = await limiter.limit(`sid:${sid}`);
      if (!sidResult.success) {
        return NextResponse.json({ message: "You're making requests too quickly. Please slow down and try again." }, { status: 429 });
      }
    }
  
    // 4. Response Finalization
    const res = NextResponse.next();
  
    // If we generated a new SID, attach it to the successful response
    if (isNewSid) {
      res.cookies.set("void_sid", sid, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production', // Set to false if testing on local http (non-https)
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 30,
      });
    }
  
    return res;
}

export const config = {
  matcher: [
    '/api/sender/:path*',
    '/get-file/:path*',
    '/receive/:path*',
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};