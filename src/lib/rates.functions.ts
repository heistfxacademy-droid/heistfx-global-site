import { createServerFn } from "@tanstack/react-start";
import { fetchUsdToKesRate } from "@/lib/rates";

export const getUsdToKesRate = createServerFn({ method: "GET" }).handler(async () => {
  return fetchUsdToKesRate();
});