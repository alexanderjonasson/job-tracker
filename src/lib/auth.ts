import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "./prisma";
import { isAllowedAuthPath } from "./auth-paths";
import { demoEmailRefused, isDemoEmail } from "./demo";

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: { enabled: true },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (!isAllowedAuthPath(ctx.path)) {
        throw new APIError("NOT_FOUND");
      }
      // Demo accounts are deleted after a day, and only startDemo may make
      // them. Its call comes from the server, so it has no request.
      if (ctx.path === "/sign-up/email" && ctx.request && isDemoEmail(String(ctx.body?.email ?? ""))) {
        throw new APIError("BAD_REQUEST", { message: demoEmailRefused });
      }
    }),
  },
  telemetry: { enabled: false },
  plugins: [nextCookies()],
});
