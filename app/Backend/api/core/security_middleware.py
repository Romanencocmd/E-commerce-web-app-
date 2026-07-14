from collections import defaultdict, deque
from time import monotonic

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse

from app.Backend.api.core.config import settings


UNSAFE_METHODS = {"DELETE", "PATCH", "POST", "PUT"}
AUTH_RATE_LIMIT_PATHS = {
    "/auth/login",
    "/auth/password-reset/confirm",
    "/auth/password-reset/request",
    "/auth/refresh",
    "/auth/register",
    "/auth/resend-verification",
    "/auth/verify-email",
}


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
        response.headers.setdefault("Cross-Origin-Opener-Policy", "same-origin")
        response.headers.setdefault("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
        response.headers.setdefault(
            "Content-Security-Policy",
            "base-uri 'self'; object-src 'none'; frame-ancestors 'none'",
        )

        if settings.SECURITY_HSTS_ENABLED:
            response.headers.setdefault(
                "Strict-Transport-Security",
                "max-age=31536000; includeSubDomains",
            )

        return response


class RequestSecurityMiddleware(BaseHTTPMiddleware):
    def __init__(self, app):
        super().__init__(app)
        self.request_windows = defaultdict(deque)

    async def dispatch(self, request: Request, call_next):
        size_response = self.reject_large_request(request)

        if size_response:
            return size_response

        origin_response = self.reject_untrusted_origin(request)

        if origin_response:
            return origin_response

        rate_response = self.reject_rate_limited_request(request)

        if rate_response:
            return rate_response

        return await call_next(request)

    def reject_large_request(self, request: Request):
        content_length = request.headers.get("content-length")

        if not content_length:
            return None

        try:
            request_size = int(content_length)
        except ValueError:
            return JSONResponse({"detail": "Invalid Content-Length header"}, status_code=400)

        if request_size > settings.MAX_REQUEST_BODY_BYTES:
            return JSONResponse({"detail": "Request body too large"}, status_code=413)

        return None

    def reject_untrusted_origin(self, request: Request):
        if request.method.upper() not in UNSAFE_METHODS:
            return None

        origin = request.headers.get("origin")

        if not origin:
            return None

        if origin not in settings.cors_origins:
            return JSONResponse({"detail": "Origin is not allowed"}, status_code=403)

        return None

    def reject_rate_limited_request(self, request: Request):
        client_host = request.client.host if request.client else "unknown"
        path = request.url.path
        limit = (
            settings.AUTH_RATE_LIMIT_PER_MINUTE
            if path in AUTH_RATE_LIMIT_PATHS
            else settings.API_RATE_LIMIT_PER_MINUTE
        )
        window_key = f"{client_host}:{path}"
        now = monotonic()
        window = self.request_windows[window_key]

        while window and now - window[0] > 60:
            window.popleft()

        if len(window) >= limit:
            return JSONResponse(
                {"detail": "Too many requests. Please try again shortly."},
                status_code=429,
                headers={"Retry-After": "60"},
            )

        window.append(now)
        return None
