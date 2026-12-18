import { clerkClient, clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isAdminRoute = createRouteMatcher([
  "/admin(.*)",
]);

const isCheckRoleRoute = createRouteMatcher([
  "/check-role(.*)",
]);

const isStudentRoute = createRouteMatcher([
  "/student(.*)",
]);

const isGuardRoute = createRouteMatcher([
  "/guard(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  if (isAdminRoute(req)||isStudentRoute(req)||isGuardRoute(req)) {
    await auth.protect();

    const { userId } = await auth();
    if (!userId)
      await auth.protect();

    if (userId) {
      const client = await clerkClient();
      const user = await client.users.getUser(userId);
      
      const authorized = 
            isAdminRoute(req)
              ? user?.publicMetadata?.role === "admin"
              : isStudentRoute(req)
                ? user?.publicMetadata?.role === "student"
                : user?.publicMetadata?.role === "guard"

      if (!authorized)
        return Response.redirect(
          new URL("/unautorized", req.url),
        );
    };

  } else if (isCheckRoleRoute(req))
      await auth.protect();
});

export const config = {
    matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
    // Always run for Clerk-specific frontend API routes
    '/__clerk/(.*)',
  ],
}