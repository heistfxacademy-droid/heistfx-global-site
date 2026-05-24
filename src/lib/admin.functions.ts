import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const ADMIN_EMAIL = "heistfxacademy@gmail.com";

export const ensureAdminRole = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z.object({ userId: z.string(), email: z.string().email() }).parse(data)
  )
  .handler(async ({ data }) => {
    return { isAdmin: data.email.toLowerCase() === ADMIN_EMAIL };
  });
