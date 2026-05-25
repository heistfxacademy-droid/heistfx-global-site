import { useState, useEffect, useRef } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Bot, Zap, Lock, Brain, Shield, Smartphone, ArrowRight, TrendingUp,
  Check, MapPin, Phone, Mail, Clock, MessageCircle, Star, Sparkles,
  Music2, Instagram, Youtube, Send,
} from "lucide-react";
import heroImg from "@/assets/hero-trading.jpg";
import aiImg from "@/assets/ai-network.jpg";
import dashImg from "@/assets/dashboard.jpg";
import hoodieImg from "@/assets/hoodie.png";
import { CheckoutDialog } from "@/components/CheckoutDialog";
import { MerchDialog } from "@/components/MerchDialog";
import { AccountManagementDialog } from "@/components/AccountManagementDialog";
import { PAYMENT_CONFIG, PLANS, type PlanKey } from "@/lib/payment-config";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  component: Home,
  head: () => ({
    meta: [
      { title: "Heistfx Turbo Pro — Automated MT5 Forex EA | Heist Global Kisii" },
      { name: "description", content: "Heistfx Turbo Pro is an automated MT5 forex expert advisor by Heist Global, Kisii. Real office, real support, M-Pesa payments." },
    ],
  }),
});

const WA = "https://wa.me/254114554733";
const PHONE = "+254 114 554 733";
const EMAIL = "heistglobal1@gmail.com";

function Nav() {
  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/70 border-b border-border/60">
      <div className="container mx-auto flex items-center justify-between px-6 py-4">
        <a href="#top" className="flex items-center gap-2 font-bold text-lg">
          <span className="grid place-items-center w-9 h-9 rounded-xl bg-gradient-primary text-primary-foreground">
            <Bot className="w-5 h-5" />
          </span>
          <span>Heistfx Turbo Pro</span>
        </a>
        <nav className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
          <a href="#features" className="hover:text-foreground">Features</a>
          <a href="#how" className="hover:text-foreground">How It Works</a>
          <a href="#pricing" className="hover:text-foreground">Pricing</a>
          <a href="#managed" className="hover:text-foreground">Managed Accounts</a>
          <a href="#merch" className="hover:text-foreground">Merch</a>
          <a href="#install" className="hover:text-foreground">Install Guide</a>
          <a href="#about" className="hover:text-foreground">About</a>
          <a href="#contact" className="hover:text-foreground">Contact</a>

        </nav>
        <a href="#pricing" className="rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold hover:opacity-90 transition">
          Get Started
        </a>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section id="top" className="relative overflow-hidden bg-hero-radial">
      <img src={heroImg} alt="" className="absolute inset-0 w-full h-full object-cover opacity-20" width={1600} height={900} />
      <div className="relative container mx-auto px-6 py-28 md:py-36 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-4 py-1.5 text-xs font-medium text-primary">
          <Bot className="w-3.5 h-3.5" /> MT5 Expert Advisor
        </span>
        <h1 className="mt-6 text-5xl md:text-7xl font-bold tracking-tight">
          Trade Smarter with <br />
          <span className="text-gradient">Heistfx Turbo Pro</span>
        </h1>
        <p className="mt-6 max-w-2xl mx-auto text-lg text-muted-foreground">
          An automated forex expert advisor that trades for you 24/5. Set it up once and let the algorithm work while you sleep.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <a href="#pricing" className="inline-flex items-center gap-2 rounded-xl bg-primary text-primary-foreground px-6 py-3 font-semibold shadow-glow hover:opacity-90 transition">
            Get Started Now <ArrowRight className="w-4 h-4" />
          </a>
          <a href="#performance" className="inline-flex items-center gap-2 rounded-xl bg-surface border border-border px-6 py-3 font-semibold hover:bg-surface-2 transition">
            View Performance <TrendingUp className="w-4 h-4" />
          </a>
        </div>
        <div className="mt-16 grid grid-cols-3 gap-6 max-w-2xl mx-auto">
          {[["24/5", "Auto Trading"], ["15+", "Currency Pairs"], ["500+", "Active Users"]].map(([n, l]) => (
            <div key={l}>
              <div className="text-3xl md:text-4xl font-bold text-gradient">{n}</div>
              <div className="text-sm text-muted-foreground mt-1">{l}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function OfficeBadge() {
  return (
    <section className="container mx-auto px-6 -mt-6 relative z-10">
      <div className="rounded-2xl border border-primary/40 bg-gradient-to-r from-primary/15 to-primary/5 p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center gap-4 shadow-card">
        <div className="grid place-items-center w-14 h-14 rounded-xl bg-primary/20 shrink-0">
          <MapPin className="w-7 h-7 text-primary" />
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-lg">📍 Visit Our Physical Office</h3>
          <p className="text-muted-foreground mt-1">
            Twin Towers, 4th Floor, Room TT410, Kisii Town, Kenya · Mon–Fri 9am–5pm · Walk-ins welcome!
          </p>
        </div>
        <a href="#contact" className="rounded-lg bg-primary text-primary-foreground px-5 py-2.5 text-sm font-semibold hover:opacity-90 transition shrink-0">
          Get Directions
        </a>
      </div>
    </section>
  );
}

function Ticker() {
  const items = ["EURUSD +1.42%", "XAUUSD +2.18%", "GBPUSD +0.86%", "USDJPY +1.05%", "AUDUSD +0.74%", "NZDUSD +0.63%", "USDCAD +0.91%", "BTCUSD +3.42%", "ETHUSD +2.91%", "EURJPY +1.21%"];
  return (
    <div className="border-y border-border bg-surface/50 py-3 overflow-hidden">
      <div className="flex gap-8 animate-ticker whitespace-nowrap w-max">
        {[...items, ...items].map((t, i) => (
          <span key={i} className="text-sm font-mono text-primary">{t}</span>
        ))}
      </div>
    </div>
  );
}

function Features() {
  const items = [
    { icon: Zap, t: "Lightning Fast Execution", d: "Sub-millisecond order execution with smart entry and exit algorithms." },
    { icon: Lock, t: "Account-Locked Security", d: "Each license is locked to your MT5 account number. No sharing, no piracy." },
    { icon: Brain, t: "Advanced Scalping Strategy", d: "Proprietary algorithm that identifies high-probability setups across multiple pairs." },
    { icon: Shield, t: "License Verification", d: "Server-side license validation ensures only paying customers can run the bot." },
    { icon: TrendingUp, t: "Auto Risk Management", d: "Built-in stop-loss, take-profit, and trailing stop to protect your capital." },
    { icon: Smartphone, t: "M-Pesa Payments", d: "Pay instantly with M-Pesa STK Push. Get your license in seconds." },
  ];
  return (
    <section id="features" className="container mx-auto px-6 py-24">
      <div className="text-center max-w-2xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-bold">Why Choose Heistfx Turbo Pro</h2>
        <p className="mt-4 text-muted-foreground">Built for serious traders who want consistent, automated results.</p>
      </div>
      <div className="mt-14 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((it) => (
          <div key={it.t} className="rounded-2xl border border-border bg-card p-7 hover:border-primary/50 hover:-translate-y-1 transition">
            <div className="grid place-items-center w-12 h-12 rounded-xl bg-primary/15 text-primary">
              <it.icon className="w-6 h-6" />
            </div>
            <h3 className="mt-5 text-xl font-semibold">{it.t}</h3>
            <p className="mt-2 text-muted-foreground text-sm leading-relaxed">{it.d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function AISection() {
  return (
    <section className="container mx-auto px-6 py-24 grid md:grid-cols-2 gap-12 items-center">
      <div>
        <span className="text-sm font-semibold text-primary uppercase tracking-wider">AI-Powered Engine</span>
        <h2 className="mt-3 text-4xl md:text-5xl font-bold">Built on a smarter algorithm</h2>
        <p className="mt-5 text-muted-foreground">
          A multi-layer engine that thinks in probabilities, not predictions. Turbo Pro evaluates structure, momentum, and liquidity before every trade.
        </p>
        <div className="mt-8 space-y-5">
          {[
            ["Pattern Recognition", "Detects micro-trends across 15+ pairs in real time."],
            ["Smart Execution", "Adaptive entries with VPS-grade latency under 50ms."],
            ["Self-Tuning Risk", "Dynamic SL/TP adjusts to current market volatility."],
          ].map(([t, d]) => (
            <div key={t} className="flex gap-4">
              <Sparkles className="w-5 h-5 text-primary mt-1 shrink-0" />
              <div>
                <div className="font-semibold">{t}</div>
                <div className="text-sm text-muted-foreground">{d}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="relative rounded-3xl overflow-hidden border border-border shadow-card">
        <img src={aiImg} alt="AI neural network powering Heistfx Turbo Pro" className="w-full h-auto" loading="lazy" width={1200} height={900} />
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    ["Pay with M-Pesa", "Enter your phone number and confirm the STK Push payment."],
    ["Download the EA", "After payment, download the Heistfx Turbo Pro installer instantly."],
    ["Activate License", "Enter your MT5 account number to activate your personal license."],
    ["Start Trading", "Attach the EA to your chart and let it trade automatically 24/5."],
  ];
  return (
    <section id="how" className="bg-surface/40 border-y border-border">
      <div className="container mx-auto px-6 py-24">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold">How It Works</h2>
          <p className="mt-4 text-muted-foreground">From payment to live trading in under 5 minutes.</p>
        </div>
        <div className="mt-14 grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map(([t, d], i) => (
            <div key={t} className="relative rounded-2xl border border-border bg-card p-7">
              <div className="text-5xl font-bold text-primary/30">0{i + 1}</div>
              <h3 className="mt-3 text-xl font-semibold">{t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Performance() {
  return (
    <section id="performance" className="container mx-auto px-6 py-24 grid md:grid-cols-2 gap-12 items-center">
      <div className="rounded-3xl overflow-hidden border border-border shadow-card order-2 md:order-1">
        <img src={dashImg} alt="Live forex trading dashboard" className="w-full h-auto" loading="lazy" width={1400} height={900} />
      </div>
      <div className="order-1 md:order-2">
        <span className="text-sm font-semibold text-primary uppercase tracking-wider">Live Performance</span>
        <h2 className="mt-3 text-4xl md:text-5xl font-bold">Real numbers. Real traders.</h2>
        <p className="mt-5 text-muted-foreground">
          Heistfx Turbo Pro doesn't just promise — it delivers. Our scalping algorithm is battle-tested across major pairs and tracked live across hundreds of trader accounts.
        </p>
        <div className="mt-8 grid grid-cols-2 gap-4">
          {[["87%", "Avg. Win Rate"], ["1:2.5", "Risk : Reward"], ["12.4K", "Trades Executed"], ["500+", "Active Traders"]].map(([n, l]) => (
            <div key={l} className="rounded-xl border border-border bg-card p-5">
              <div className="text-3xl font-bold text-gradient">{n}</div>
              <div className="text-sm text-muted-foreground mt-1">{l}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Broker() {
  return (
    <section className="bg-surface/40 border-y border-border">
      <div className="container mx-auto px-6 py-20 grid md:grid-cols-2 gap-10 items-center">
        <div>
          <span className="text-sm font-semibold text-primary uppercase tracking-wider">Recommended Broker</span>
          <h2 className="mt-3 text-4xl font-bold">Trade with JustMarkets</h2>
          <p className="mt-4 text-muted-foreground">
            For best results with Heistfx Turbo Pro, we recommend opening an MT5 account with JustMarkets — our tested broker for optimal EA performance.
          </p>
          <a href="https://one.justmarkets.link/a/6va750r2sz" target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary text-primary-foreground px-6 py-3 font-semibold hover:opacity-90 transition">
            Open Free Account <ArrowRight className="w-4 h-4" />
          </a>
        </div>
        <ul className="space-y-3">
          {[
            "Fully compatible with Heistfx Turbo Pro EA",
            "Low spreads & fast execution for scalping",
            "M-Pesa deposits & withdrawals supported",
            "High leverage available for forex traders",
            "Regulated broker trusted worldwide",
          ].map((t) => (
            <li key={t} className="flex items-start gap-3">
              <Check className="w-5 h-5 text-primary mt-0.5 shrink-0" /> {t}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Testimonials() {
  const ts = [
    { q: "Heistfx Turbo Pro has completely changed my trading. I set it up once and it's been consistent ever since. The M-Pesa payment was instant.", n: "Brian Kipchoge", r: "Forex Trader, Nairobi" },
    { q: "I was skeptical at first, but after 3 months my account has grown steadily. The risk management is solid — I sleep well at night.", n: "Grace Wanjiku", r: "Part-time Trader, Mombasa" },
    { q: "Best EA I've used on MT5. The license system is smooth and support responds fast. Worth every shilling.", n: "James Ochieng", r: "Full-time Trader, Kisumu" },
  ];
  return (
    <section className="container mx-auto px-6 py-24">
      <div className="text-center max-w-2xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-bold">What Traders Say</h2>
        <p className="mt-4 text-muted-foreground">Join hundreds of traders already using Heistfx Turbo Pro.</p>
      </div>
      <div className="mt-14 grid md:grid-cols-3 gap-6">
        {ts.map((t) => (
          <figure key={t.n} className="rounded-2xl border border-border bg-card p-7">
            <div className="flex gap-1 text-primary">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}</div>
            <blockquote className="mt-4 text-foreground/90 leading-relaxed">"{t.q}"</blockquote>
            <figcaption className="mt-5">
              <div className="font-semibold">{t.n}</div>
              <div className="text-sm text-muted-foreground">{t.r}</div>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="about" className="bg-surface/40 border-y border-border">
      <div className="container mx-auto px-6 py-24">
        <div className="max-w-3xl mx-auto text-center">
          <span className="text-sm font-semibold text-primary uppercase tracking-wider">About Us</span>
          <h2 className="mt-3 text-4xl md:text-5xl font-bold">About Heist Global</h2>
          <p className="mt-5 text-muted-foreground text-lg">
            Heistfx Turbo Pro is developed and operated by a team of Kenyan forex traders and software engineers.
          </p>
        </div>

        <div className="mt-14 grid md:grid-cols-2 gap-8">
          <div className="rounded-2xl border border-border bg-card p-8">
            <div className="flex items-center gap-3">
              <MapPin className="w-6 h-6 text-primary" />
              <h3 className="text-2xl font-bold">Our Physical Location</h3>
            </div>
            <p className="mt-4 text-lg font-semibold">Heist Global</p>
            <p className="text-muted-foreground">Twin Towers, 4th Floor, Room TT410</p>
            <p className="text-muted-foreground">Kisii Town, Kenya</p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-8">
            <div className="flex items-center gap-3">
              <Check className="w-6 h-6 text-primary" />
              <h3 className="text-2xl font-bold">Our Commitment</h3>
            </div>
            <ul className="mt-4 space-y-3">
              {[
                ["Transparency", "You can visit our physical office. No anonymity."],
                ["Local Support", "Get help via phone, WhatsApp, or in person in Kisii."],
                ["Real Results", "Our EA is tested on live accounts, not just backtests."],
              ].map(([t, d]) => (
                <li key={t} className="flex gap-3">
                  <Check className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                  <div><span className="font-semibold">{t}</span> — <span className="text-muted-foreground">{d}</span></div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function Pricing() {
  const [open, setOpen] = useState<PlanKey | null>(null);

  const plans: Array<{ key: PlanKey; name: string; desc: string; usd: number; price: string; per: string; featured?: boolean; feats: string[] }> = [
    { key: "monthly", name: "Monthly", desc: "Perfect for trying out the bot", usd: PLANS.monthly.usd, price: `$${PLANS.monthly.usd}`, per: PLANS.monthly.per, feats: ["Full EA access", "1 MT5 account license", "Auto risk management", "Email support", "Monthly updates"] },
    { key: "quarterly", name: "Quarterly", desc: "Save vs monthly — great mid-term option", usd: PLANS.quarterly.usd, price: `$${PLANS.quarterly.usd}`, per: PLANS.quarterly.per, featured: true, feats: ["Full EA access", "1 MT5 account license", "Auto risk management", "Priority email support", "All updates included"] },
    { key: "lifetime", name: "Lifetime", desc: "One payment for lifetime bot access", usd: PLANS.lifetime.usd, price: `$${PLANS.lifetime.usd}`, per: PLANS.lifetime.per, feats: ["Full EA access", "1 MT5 account license", "Auto risk management", "Priority support", "Lifetime updates included", "Free strategy guides"] },
  ];
  return (
    <section id="pricing" className="container mx-auto px-6 py-24">
      <div className="text-center max-w-2xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-bold">Simple, Transparent Pricing</h2>
        <p className="mt-4 text-muted-foreground">Pay via M-Pesa STK Push or USDT (TRC20). Prices in USD — converted to KES live at checkout.</p>
      </div>
      <div className="mt-14 grid md:grid-cols-3 gap-6">
        {plans.map((p) => (
          <div key={p.name} className={`relative rounded-2xl border p-8 ${p.featured ? "border-primary bg-card shadow-glow scale-[1.02]" : "border-border bg-card"}`}>
            {p.featured && <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full">Best Value</span>}
            <h3 className="text-2xl font-bold">{p.name}</h3>
            <p className="text-muted-foreground text-sm mt-1">{p.desc}</p>
            <div className="mt-6 flex items-baseline gap-1">
              <span className="text-5xl font-bold text-gradient">{p.price}</span>
              <span className="text-muted-foreground">{p.per}</span>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Converted to KES at live rate during M-Pesa checkout</p>
            <ul className="mt-6 space-y-3">
              {p.feats.map((f) => <li key={f} className="flex gap-2 text-sm"><Check className="w-4 h-4 text-primary mt-0.5 shrink-0" /> {f}</li>)}
            </ul>
            <button onClick={() => setOpen(p.key)} className={`mt-7 block w-full text-center rounded-xl py-3 font-semibold transition ${p.featured ? "bg-primary text-primary-foreground hover:opacity-90" : "bg-surface-2 hover:bg-secondary"}`}>
              Get Started
            </button>
          </div>
        ))}
      </div>
      {open && <CheckoutDialog planKey={open} onClose={() => setOpen(null)} />}
    </section>
  );
}

function MerchOrderButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)} size="lg" className="mt-6 bg-gradient-primary text-primary-foreground shadow-glow hover:opacity-95">
        Order Hoodie Now
      </Button>
      {open && <MerchDialog onClose={() => setOpen(false)} />}
    </>
  );
}

function Merch() {
  return (
    <section id="merch" className="bg-surface/40 border-y border-border">
      <div className="container mx-auto px-6 py-24">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-sm font-semibold text-primary uppercase tracking-wider">Official Merchandise</span>
          <h2 className="mt-3 text-4xl md:text-5xl font-bold">Heistglobal Merchandise</h2>
          <p className="mt-4 text-muted-foreground">Premium branded gear. Wear the brand. Trade like a heist.</p>
        </div>
        <div className="mt-14 max-w-5xl mx-auto grid md:grid-cols-2 gap-10 items-center rounded-3xl border border-border bg-card p-8 md:p-12">
          <div className="bg-surface-2 rounded-2xl p-6 flex items-center justify-center">
            <img src={hoodieImg} alt="Heist Global branded red hoodie" className="max-h-96 w-auto" loading="lazy" width={1024} height={1024} />
          </div>
          <div>
            <span className="inline-block text-xs font-bold text-primary bg-primary/15 px-3 py-1 rounded-full">KES 3,000</span>
            <h3 className="mt-3 text-3xl font-bold">Heist Global Hoodie</h3>
            <p className="text-muted-foreground mt-1">Branded · All Colors · Free Delivery</p>
            <p className="mt-4 text-foreground/90">
              Custom-printed Heist Global hoodie. Comfortable, durable, and built for the streets and the trading desk.
            </p>
            <ul className="mt-5 space-y-2 text-sm">
              {["KES 3,000 — branding included, no hidden fees", "Free delivery countrywide (Kenya)", "Available in all colors — pick your vibe", "Sizes S, M, L, XL, XXL"].map((t) => (
                <li key={t} className="flex gap-2"><Check className="w-4 h-4 text-primary mt-0.5 shrink-0" /> {t}</li>
              ))}
            </ul>
            <div className="mt-6 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-gradient">KES 3,000</span>
              <span className="text-muted-foreground text-sm">per hoodie</span>
            </div>
            <MerchOrderButton />
            <p className="mt-3 text-xs text-muted-foreground">Pay via M-Pesa Till, then submit your phone, email and delivery address.</p>
            <p className="mt-6 text-sm text-primary font-medium">✨ More merchandise (T-shirts, caps, mugs) coming soon!</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section id="contact" className="container mx-auto px-6 py-24">
      <div className="text-center max-w-2xl mx-auto">
        <span className="text-sm font-semibold text-primary uppercase tracking-wider">Get In Touch</span>
        <h2 className="mt-3 text-4xl md:text-5xl font-bold">Contact Us</h2>
        <p className="mt-4 text-muted-foreground">Reach us online — or stop by our office in Kisii Town.</p>
      </div>
      <div className="mt-14 grid lg:grid-cols-2 gap-8">
        <div className="rounded-2xl border border-border bg-card p-8 space-y-5">
          <ContactRow icon={MapPin} label="Address" value="Twin Towers, 4th Floor, Room TT410, Kisii Town" />
          <ContactRow icon={Phone} label="Phone / WhatsApp" value={PHONE} href={WA} />
          <ContactRow icon={Mail} label="Email" value={EMAIL} href={`mailto:${EMAIL}`} />
          <ContactRow icon={Clock} label="Office Hours" value="Monday – Friday, 9 AM – 5 PM" />
          <a href={WA} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-2 rounded-xl bg-primary text-primary-foreground px-5 py-2.5 font-semibold hover:opacity-90 transition">
            <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
          </a>
        </div>
        <div className="rounded-2xl overflow-hidden border border-border bg-card min-h-[400px]">
          <iframe
            title="Heist Global office location — Kisii Town"
            src="https://www.google.com/maps?q=Twin+Towers+Kisii+Town+Kenya&output=embed"
            width="100%"
            height="100%"
            style={{ border: 0, minHeight: 400 }}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  );
}

function ContactRow({ icon: Icon, label, value, href }: { icon: typeof MapPin; label: string; value: string; href?: string }) {
  const content = (
    <div className="flex gap-4">
      <div className="grid place-items-center w-11 h-11 rounded-lg bg-primary/15 text-primary shrink-0"><Icon className="w-5 h-5" /></div>
      <div>
        <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
        <div className="font-semibold mt-0.5">{value}</div>
      </div>
    </div>
  );
  return href ? <a href={href} target="_blank" rel="noopener noreferrer" className="block hover:opacity-80 transition">{content}</a> : content;
}

function FAQ() {
  const items = [
    ["What is Heistfx Turbo Pro?", "An automated MT5 expert advisor (forex trading bot) built by Heist Global. It trades 24/5 across 15+ pairs using a proprietary scalping algorithm."],
    ["How do I pay?", "Pay via M-Pesa Till or USDT (TRC20). After payment, upload your screenshot via WhatsApp and we deliver your EA within 24 hours."],
    ["Can I use it on multiple accounts?", "Each license is locked to one MT5 account number. For additional accounts, you need additional licenses."],
    ["What currency pairs does it trade?", "15+ major and minor pairs including EURUSD, GBPUSD, XAUUSD, USDJPY, BTCUSD and more."],
    ["Is there a free trial?", "We don't currently offer a free trial, but our monthly plan is the lowest-risk way to test the EA on a live account."],
    ["What happens when my subscription expires?", "The EA stops opening new trades. You can renew anytime via M-Pesa or USDT to resume trading."],
  ];
  return (
    <section className="bg-surface/40 border-y border-border">
      <div className="container mx-auto px-6 py-24 max-w-3xl">
        <div className="text-center">
          <h2 className="text-4xl md:text-5xl font-bold">Frequently Asked Questions</h2>
          <p className="mt-4 text-muted-foreground">Everything you need to know before getting started.</p>
        </div>
        <div className="mt-12 space-y-3">
          {items.map(([q, a]) => (
            <details key={q} className="group rounded-xl border border-border bg-card p-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex items-center justify-between cursor-pointer font-semibold">
                {q}
                <span className="text-primary group-open:rotate-45 transition">+</span>
              </summary>
              <p className="mt-3 text-muted-foreground text-sm leading-relaxed">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="container mx-auto px-6 py-12 grid md:grid-cols-3 gap-8">
        <div>
          <div className="flex items-center gap-2 font-bold">
            <span className="grid place-items-center w-8 h-8 rounded-lg bg-gradient-primary text-primary-foreground"><Bot className="w-4 h-4" /></span>
            Heistfx Turbo Pro
          </div>
          <p className="mt-3 text-sm text-muted-foreground">Automated MT5 forex EA by Heist Global, Kisii.</p>
        </div>
        <div>
          <div className="font-semibold">Visit Us</div>
          <p className="mt-3 text-sm text-muted-foreground">Twin Towers, 4th Floor, Room TT410<br />Kisii Town, Kenya</p>
        </div>
        <div>
          <div className="font-semibold">Follow</div>
          <div className="mt-3 flex gap-3">
            {[
              { Icon: Send, href: "https://t.me/Heistfxacademy", label: "Telegram" },
              { Icon: Music2, href: "https://www.tiktok.com/@heistglobal?_r=1&_t=ZS-96YzPpWpKCK", label: "TikTok" },
              { Icon: Instagram, href: "https://www.instagram.com/_heistglobal_?igsh=MXRiZG91bXJ6Zmk5Mg%3D%3D&utm_source=qr", label: "Instagram" },
              { Icon: Youtube, href: "https://youtube.com/@heistglobal?si=_3Ow7BQ2EJP_CGkP", label: "YouTube" },
              { Icon: MessageCircle, href: WA, label: "WhatsApp" },
            ].map(({ Icon, href, label }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
                className="grid place-items-center w-10 h-10 rounded-full border border-border hover:bg-primary hover:text-primary-foreground hover:border-primary transition">
                <Icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Heist Global. Trading involves risk. Past performance does not guarantee future results.
      </div>
    </footer>
  );
}

function WhatsAppFloat() {
  return (
    <a
      href={WA}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-6 right-6 z-50 grid place-items-center w-16 h-16 rounded-full text-white shadow-glow animate-pulse-ring hover:scale-110 transition"
      style={{ backgroundColor: "var(--color-whatsapp)" }}
    >
      <MessageCircle className="w-8 h-8" />
    </a>
  );
}

function SocialRail() {
  const links = [
    { Icon: Send, href: "https://t.me/Heistfxacademy", label: "Telegram" },
    { Icon: Music2, href: "https://www.tiktok.com/@heistglobal?_r=1&_t=ZS-96YzPpWpKCK", label: "TikTok" },
    { Icon: Instagram, href: "https://www.instagram.com/_heistglobal_?igsh=MXRiZG91bXJ6Zmk5Mg%3D%3D&utm_source=qr", label: "Instagram" },
    { Icon: Youtube, href: "https://youtube.com/@heistglobal?si=_3Ow7BQ2EJP_CGkP", label: "YouTube" },
    { Icon: MessageCircle, href: WA, label: "WhatsApp" },
  ];
  return (
    <div className="hidden lg:flex fixed left-4 top-1/2 -translate-y-1/2 z-40 flex-col gap-3">
      {links.map(({ Icon, href, label }) => (
        <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
          className="grid place-items-center w-10 h-10 rounded-full bg-surface/80 border border-border text-muted-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary transition">
          <Icon className="w-4 h-4" />
        </a>
      ))}
    </div>
  );
}

function LiveChart() {
  const pairs = [
    { label: "EUR/USD", sym: "FX:EURUSD" },
    { label: "XAU/USD", sym: "OANDA:XAUUSD" },
    { label: "GBP/USD", sym: "FX:GBPUSD" },
    { label: "USD/JPY", sym: "FX:USDJPY" },
    { label: "BTC/USD", sym: "BINANCE:BTCUSDT" },
  ];
  const [active, setActive] = useState(pairs[0]);

  return (
    <section className="relative overflow-hidden border-y border-border">
      <img src={heroImg} alt="" className="absolute inset-0 w-full h-full object-cover opacity-10" loading="lazy" width={1600} height={900} />
      <div className="relative container mx-auto px-6 py-24">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-sm font-semibold text-primary uppercase tracking-wider">Live Market</span>
          <h2 className="mt-3 text-4xl md:text-5xl font-bold">Real-time forex charts</h2>
          <p className="mt-4 text-muted-foreground">Full TradingView charts with indicators, drawing tools, and real-time data. Analyze markets like a pro.</p>
        </div>
        <div className="mt-10 flex flex-wrap justify-center gap-2">
          {pairs.map((p) => (
            <button key={p.sym} onClick={() => setActive(p)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold border transition ${active.sym === p.sym ? "bg-primary text-primary-foreground border-primary" : "bg-surface border-border text-muted-foreground hover:text-foreground"}`}>
              {p.label}
            </button>
          ))}
        </div>
        <div className="mt-8 rounded-2xl overflow-hidden border border-border bg-card shadow-card">
          <TradingViewWidget key={active.sym} symbol={active.sym} />
        </div>
      </div>
    </section>
  );
}

function TradingViewWidget({ symbol }: { symbol: string }) {
  const containerRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol,
      interval: "15",
      timezone: "Africa/Nairobi",
      theme: "dark",
      style: "1",
      locale: "en",
      allow_symbol_change: true,
      support_host: "https://www.tradingview.com",
      enable_publishing: false,
      hide_top_toolbar: false,
      hide_legend: false,
      save_image: true,
      calendar: false,
      hide_volume: false,
      studies: ["STD;RSI", "STD;MACD"],
      show_popup_button: true,
      popup_width: "1000",
      popup_height: "650",
      withdateranges: true,
      details: true,
      hotlist: true,
    });
    el.appendChild(script);

    return () => { el.innerHTML = ""; };
  }, [symbol]);

  return (
    <div className="tradingview-widget-container" style={{ height: 650, width: "100%" }}>
      <div ref={containerRef} className="tradingview-widget-container__widget" style={{ height: "calc(100% - 32px)", width: "100%" }} />
      <div className="tradingview-widget-copyright text-center py-1">
        <a href="https://www.tradingview.com/" rel="noopener nofollow noreferrer" target="_blank" className="text-xs text-muted-foreground hover:text-primary">
          Track all markets on TradingView
        </a>
      </div>
    </div>
  );
}

function InstallGuide() {
  const steps = [
    ["Open MetaTrader 5", "Launch your MT5 platform on desktop (Windows recommended) or VPS."],
    ["Open the Data Folder", "In MT5: File → Open Data Folder. A new explorer window opens."],
    ["Copy the EA File", "Navigate to MQL5 → Experts. Paste the HeistfxTurboPro.ex5 file here."],
    ["Restart MT5", "Close and reopen MT5 so it detects the new Expert Advisor."],
    ["Attach to Chart", "Open a chart (e.g. EURUSD M15), drag Heistfx Turbo Pro onto it."],
    ["Enable Auto Trading", "Allow algorithmic trading and enter your MT5 account number to activate the license."],
  ];
  return (
    <section id="install" className="container mx-auto px-6 py-24">
      <div className="text-center max-w-2xl mx-auto">
        <span className="text-sm font-semibold text-primary uppercase tracking-wider">Install Guide</span>
        <h2 className="mt-3 text-4xl md:text-5xl font-bold">Up and running in 5 minutes</h2>
        <p className="mt-4 text-muted-foreground">Follow these six steps after you receive your EA file via WhatsApp or email.</p>
      </div>
      <div className="mt-14 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {steps.map(([t, d], i) => (
          <div key={t} className="rounded-2xl border border-border bg-card p-7">
            <div className="flex items-center gap-3">
              <span className="grid place-items-center w-9 h-9 rounded-lg bg-primary/15 text-primary font-bold">{i + 1}</span>
              <h3 className="font-semibold">{t}</h3>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{d}</p>
          </div>
        ))}
      </div>
      <div className="mt-10 text-center">
        <a href={WA} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-primary text-primary-foreground px-6 py-3 font-semibold hover:opacity-90 transition">
          <MessageCircle className="w-4 h-4" /> Need help? Message us
        </a>
      </div>
    </section>
  );
}

function ManagedAccounts() {
  const [open, setOpen] = useState(false);
  const perks = [
    ["Minimum deposit", "$200 USD on your own MT5 account"],
    ["Profit split", "50/50 between you and Heist Global"],
    ["Withdrawals", "Daily, on any profits made"],
    ["Service fee", "$19 one-time (non-refundable)"],
  ];
  return (
    <section id="managed" className="container mx-auto px-6 py-24">
      <div className="text-center max-w-2xl mx-auto">
        <span className="text-sm font-semibold text-primary uppercase tracking-wider">Done-For-You</span>
        <h2 className="mt-3 text-4xl md:text-5xl font-bold">Account Management</h2>
        <p className="mt-4 text-muted-foreground">
          Don't want to trade yourself? Share your MT5 login and we'll trade your account for you. 50/50 profit split, daily withdrawals on any profits, one-time $19 service fee.
        </p>
      </div>

      <div className="mt-14 max-w-4xl mx-auto rounded-3xl border border-border bg-card p-8 md:p-12">
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-2xl font-bold">How it works</h3>
            <ol className="mt-5 space-y-3 text-sm">
              {[
                "Fund your MT5 account with at least $200 USD on your broker.",
                "Submit your MT5 login, password, server and broker name in the form.",
                "Pay the one-time $19 service fee (M-Pesa or USDT).",
                "Once we confirm payment, we log in and start trading your account.",
                "Withdraw your share of profits daily, straight from your broker.",
              ].map((t, i) => (
                <li key={i} className="flex gap-3">
                  <span className="grid place-items-center w-7 h-7 rounded-full bg-primary/15 text-primary font-bold shrink-0">{i + 1}</span>
                  <span className="text-foreground/90">{t}</span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <div className="rounded-2xl border border-border bg-surface-2 p-6">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">Service terms</div>
              <ul className="mt-3 space-y-3 text-sm">
                {perks.map(([k, v]) => (
                  <li key={k} className="flex justify-between gap-4 border-b border-border/60 pb-2 last:border-0 last:pb-0">
                    <span className="text-muted-foreground">{k}</span>
                    <span className="font-semibold text-right">{v}</span>
                  </li>
                ))}
              </ul>
              <button onClick={() => setOpen(true)} className="mt-6 w-full rounded-xl bg-primary text-primary-foreground py-3 font-semibold hover:opacity-90 transition">
                Submit my MT5 account
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-xl border border-amber-400/30 bg-amber-400/10 p-5 text-sm text-amber-100">
          <strong className="block">⚠️ Risk disclaimer</strong>
          <p className="mt-2 leading-relaxed">
            Trading is risky and profits are <strong>not guaranteed</strong>. We don't control the markets and on a bad day in the office your account can lose money. <strong>No refunds or compensation</strong> will be issued for any money lost in the market. The $19 service fee is non-refundable.
          </p>
        </div>
      </div>

      {open && <AccountManagementDialog onClose={() => setOpen(false)} />}
    </section>
  );
}

function Home() {
  return (
    <main className="min-h-screen">
      <SocialRail />
      <Nav />
      <Hero />
      <OfficeBadge />
      <Ticker />
      <Features />
      <AISection />
      <LiveChart />
      <HowItWorks />
      <Performance />
      <Broker />
      <Testimonials />
      <About />
      <Pricing />
      <ManagedAccounts />
      <Merch />
      <InstallGuide />
      <Contact />
      <FAQ />
      <Footer />
      <WhatsAppFloat />
    </main>
  );
}
