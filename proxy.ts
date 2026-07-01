import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/login",
  },
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/crm/:path*",
    "/analytics/:path*",
    "/ai-insights/:path*",
    "/settings/:path*",
  ],
};