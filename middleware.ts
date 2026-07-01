export { default } from "next-auth/middleware";

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/crm/:path*",
    "/analytics/:path*",
    "/ai-insights/:path*",
    "/settings/:path*",
  ],
};