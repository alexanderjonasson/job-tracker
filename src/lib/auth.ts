import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "./prisma";
import { isAllowedAuthPath } from "./auth-paths";

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: { enabled: true },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (!isAllowedAuthPath(ctx.path)) {
        throw new APIError("NOT_FOUND");
      }
    }),
  },
  telemetry: { enabled: false },
  plugins: [nextCookies()],
});
