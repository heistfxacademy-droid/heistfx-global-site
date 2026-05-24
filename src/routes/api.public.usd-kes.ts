import { createFileRoute } from "@tanstack/react-router";
import { fetchUsdToKesRate } from "@/lib/rates";

export const Route = createFileRoute("/api/public/usd-kes")({
  server: {
    handlers: {
      GET: async () => {
        const rate = await fetchUsdToKesRate();
        return Response.json(rate, {
          headers: {
            "Cache-Control": "public, max-age=900",
          },
        });
      },
    },
  },
});