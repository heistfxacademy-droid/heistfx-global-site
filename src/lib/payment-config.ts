export const PAYMENT_CONFIG = {
  mpesaTill: "5686037",
  trc20Wallet: "TQfuHx4qqFU97dPfjXRpKEQnmA81PNwCvb",
  whatsapp: "https://wa.me/254114554733",
  telegram: "https://t.me/Heistfxacademy",
  tiktok: "https://www.tiktok.com/@heistglobal",
  instagram: "https://www.instagram.com/_heistglobal_",
  youtube: "https://youtube.com/@heistglobal",
  justmarkets: "https://one.justmarkets.link/a/6va750r2sz",
  email: "heistfxacademy@gmail.com",
  fallbackUsdToKes: 135,
};

export const PLANS = {
  monthly: { name: "Monthly", usd: 77, per: "/month" },
  quarterly: { name: "Quarterly", usd: 199, per: "/3 months" },
  lifetime: { name: "Lifetime", usd: 599, per: "one-time" },
} as const;

export type PlanKey = keyof typeof PLANS;
