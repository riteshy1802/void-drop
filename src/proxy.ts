import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import { uploadLimit, retrieveLimit } from "./lib/rateLimit";
import { edgeLogger as logger } from "./lib/edge-logger"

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

const ALLOWED_ORIGINS = [
  process.env.NEXT_PUBLIC_APP_URL || '',
  ...(process.env.NODE_ENV !== 'production' ? ['http://localhost:3000', 'http://127.0.0.1:3000'] : []),
].filter(Boolean);

export async function proxy(req: NextRequest) {
    const userAgent = req.headers.get("user-agent")?.toLowerCase() || "";
    const forwarded = req.headers.get("x-forwarded-for");
    const ip = forwarded?.split(",")[0]?.trim() || "127.0.0.1";
    const origin = req.headers.get("origin");
    const referer = req.headers.get("referer");
    const { pathname } = req.nextUrl;
  
    // 1. Origin Check for API routes
    if (req.nextUrl.pathname.startsWith("/api/")) {
      const isValidOrigin = !origin || ALLOWED_ORIGINS.some(allowed => 
        origin === allowed || origin.startsWith(allowed)
      );
      const isValidReferer = !referer || ALLOWED_ORIGINS.some(allowed => 
        referer.startsWith(allowed)
      );
      
      if (!isValidOrigin && !isValidReferer) {
        logger.warn({
          event: 'UNAUTHORIZED_ORIGIN',
          ip,
          origin,
          referer,
          pathname,
          status: 'blocked'
        }, 'Unauthorized origin blocked');
        return NextResponse.json({ message: "Unauthorized origin" }, { status: 403 });
      }
    }
  
    // 2. Bot Check
    if (BOT_KEYWORDS.some(keyword => userAgent.includes(keyword))) {
      logger.warn({
        event: 'BOT_BLOCKED',
        ip,
        userAgent,
        pathname,
        status: 'blocked'
      }, 'Bot traffic blocked');
      return NextResponse.json({ message: "Automated traffic not allowed." }, { status: 403 });
    }
  
    // 3. Cookie / SID Logic
    let sid = req.cookies.get("void_sid")?.value;
    let isNewSid = false;
  
    if (!sid) {
      sid = crypto.randomUUID().replace(/-/g, '').substring(0, 16);
      isNewSid = true;
      logger.info({
        event: 'NEW_SESSION_CREATED',
        sid,
        ip,
        status: 'success'
      }, 'New session ID created');
    }
  
    // 4. Rate Limiting Logic
    if (pathname.startsWith("/api/sender") || pathname.startsWith("/get-file")) {
      const isUpload = pathname.startsWith("/api/sender");
      const limiter = isUpload ? uploadLimit : retrieveLimit;
      const limitType = isUpload ? 'upload' : 'retrieve';
  
      // Check IP first (The "Shield")
      const ipResult = await limiter.limit(`ip:${ip}`);
      
      logger.info({
        event: 'RATE_LIMIT_CHECK',
        limitType,
        checkType: 'ip',
        ip,
        pathname,
        allowed: ipResult.success,
        limit: ipResult.limit,
        remaining: ipResult.remaining,
        resetAt: new Date(ipResult.reset).toISOString(),
        status: ipResult.success ? 'allowed' : 'blocked'
      }, `IP rate limit: ${ipResult.success ? 'allowed' : 'blocked'}`);
      
      if (!ipResult.success) {
        logger.warn({
          event: 'RATE_LIMIT_EXCEEDED',
          limitType,
          checkType: 'ip',
          ip,
          pathname,
          limit: ipResult.limit,
          resetAt: new Date(ipResult.reset).toISOString(),
          status: 'rate_limited'
        }, 'IP rate limit exceeded');
        return NextResponse.json({ message: "Too many requests. Please try again later." }, { status: 429 });
      }
  
      // Check SID (The "User Tracking")
      const sidResult = await limiter.limit(`sid:${sid}`);
      
      logger.info({
        event: 'RATE_LIMIT_CHECK',
        limitType,
        checkType: 'session',
        sid,
        ip,
        pathname,
        allowed: sidResult.success,
        limit: sidResult.limit,
        remaining: sidResult.remaining,
        resetAt: new Date(sidResult.reset).toISOString(),
        status: sidResult.success ? 'allowed' : 'blocked'
      }, `Session rate limit: ${sidResult.success ? 'allowed' : 'blocked'}`);
      
      if (!sidResult.success) {
        logger.warn({
          event: 'RATE_LIMIT_EXCEEDED',
          limitType,
          checkType: 'session',
          sid,
          ip,
          pathname,
          limit: sidResult.limit,
          resetAt: new Date(sidResult.reset).toISOString(),
          status: 'rate_limited'
        }, 'Session rate limit exceeded');
        return NextResponse.json({ message: "You're making requests too quickly. Please slow down and try again." }, { status: 429 });
      }
    }
  
    // 5. Response Finalization
    const res = NextResponse.next();
  
    // If we generated a new SID, attach it to the successful response
    if (isNewSid) {
      res.cookies.set("void_sid", sid, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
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