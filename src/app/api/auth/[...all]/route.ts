import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

// No POST: signing in, up and out are server actions, which count attempts.
// Over HTTP those limits could be walked around.
export const { GET } = toNextJsHandler(auth);
