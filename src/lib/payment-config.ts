export const PAYMENT_CONFIG = {
  mpesaTill: "5686037",
  nestlinkUrl: "https://me.nestlink.co.ke/Heistglobal",
  trc20Wallet: "TQfuHx4qqFU97dPfjXRpKEQnmA81PNwCvb",
  whatsapp: "https://wa.me/254114554733",
  email: "heistfxacademy@gmail.com",
  usdToKes: 135,
};

export const PLANS = {
  monthly: { name: "Monthly", usd: 99, per: "/month" },
  quarterly: { name: "Quarterly", usd: 269, per: "/3 months" },
  yearly: { name: "Yearly", usd: 949, per: "/year" },
} as const;

export type PlanKey = keyof typeof PLANS;
