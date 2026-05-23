export const PAYMENT_CONFIG = {
  mpesaTill: "5686037",
  nestlinkUrl: "https://me.nestlink.co.ke/Heistglobal",
  trc20Wallet: "TQfuHx4qqFU97dPfjXRpKEQnmA81PNwCvb",
  whatsapp: "https://wa.me/254114554733",
  telegram: "https://t.me/Heistfxacademy",
  tiktok: "https://www.tiktok.com/@heistglobal",
  instagram: "https://www.instagram.com/_heistglobal_",
  youtube: "https://youtube.com/@heistglobal",
  justmarkets: "https://one.justmarkets.link/a/6va750r2sz",
  email: "heistfxacademy@gmail.com",
  usdToKes: 135,
};

export const PLANS = {
  monthly: { name: "Monthly", usd: 99, per: "/month" },
  quarterly: { name: "Quarterly", usd: 269, per: "/3 months" },
  yearly: { name: "Yearly", usd: 949, per: "/year" },
} as const;

export type PlanKey = keyof typeof PLANS;
