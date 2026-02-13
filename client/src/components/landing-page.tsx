import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import {
  Building2,
  Shield,
  TrendingUp,
  Globe,
  Layers,
  Lock,
  ArrowRight,
  ChevronRight,
  Landmark,
  BarChart3,
  Wallet,
  FileCheck,
} from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } },
};

const features = [
  {
    icon: Building2,
    title: "Fractional Ownership",
    desc: "Own fractions of premium Qatar properties starting from a single token",
  },
  {
    icon: TrendingUp,
    title: "Secondary Market",
    desc: "Trade property tokens on our regulated internal marketplace",
  },
  {
    icon: Wallet,
    title: "Rental Yields",
    desc: "Earn automated rental income distributed directly to your wallet",
  },
  {
    icon: Globe,
    title: "Cross-Border Access",
    desc: "International investors can participate with full KYC/AML compliance",
  },
  {
    icon: Layers,
    title: "Portfolio Builder",
    desc: "Bundle multiple property tokens into diversified portfolio instruments",
  },
  {
    icon: Lock,
    title: "Asset-Backed Lending",
    desc: "Collateralize your token holdings for instant liquidity access",
  },
];

const stats = [
  { value: "$2.4B", label: "Total Assets Tokenized" },
  { value: "12,500+", label: "Token Holders" },
  { value: "8.2%", label: "Average Annual Yield" },
  { value: "47", label: "Properties Listed" },
];

export default function LandingPage() {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-background">
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Landmark className="w-6 h-6 text-chart-1" />
            <span className="font-serif text-lg font-semibold tracking-tight">QatarEstate</span>
            <Badge variant="outline" className="text-xs font-mono">TOKEN</Badge>
          </div>
          <div className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors" data-testid="link-features">Features</a>
            <a href="#properties" className="text-sm text-muted-foreground hover:text-foreground transition-colors" data-testid="link-properties">Properties</a>
            <a href="#stats" className="text-sm text-muted-foreground hover:text-foreground transition-colors" data-testid="link-stats">Statistics</a>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard")} data-testid="button-login">
              Log In
            </Button>
            <Button size="sm" onClick={() => navigate("/dashboard")} data-testid="button-launch-app">
              Launch App <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      </nav>

      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden pt-16">
        <div className="absolute inset-0">
          <img
            src="/images/hero-skyline.png"
            alt="Qatar Skyline"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/40" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/60 to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 py-20">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="max-w-2xl"
          >
            <motion.div variants={fadeUp}>
              <Badge variant="secondary" className="mb-6 font-mono text-xs">
                <Shield className="w-3 h-3 mr-1" /> Regulated & Compliant
              </Badge>
            </motion.div>
            <motion.h1
              variants={fadeUp}
              className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold leading-tight mb-6 text-white"
            >
              Tokenize Qatar's
              <br />
              <span className="text-chart-1">Premier Real Estate</span>
            </motion.h1>
            <motion.p
              variants={fadeUp}
              className="text-lg text-white/70 mb-8 max-w-lg leading-relaxed"
            >
              Invest in fractional property ownership across Lusail, The Pearl, and West Bay.
              Institutional-grade tokenization with automated yield distribution.
            </motion.p>
            <motion.div variants={fadeUp} className="flex flex-wrap gap-3">
              <Button size="lg" onClick={() => navigate("/dashboard")} data-testid="button-explore-properties">
                Explore Properties <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
              <Button variant="outline" size="lg" className="bg-white/10 backdrop-blur-sm text-white border-white/20" onClick={() => navigate("/dashboard")} data-testid="button-view-dashboard">
                View Dashboard
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section id="stats" className="py-16 border-b border-border">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="grid grid-cols-2 md:grid-cols-4 gap-8"
          >
            {stats.map((stat) => (
              <motion.div key={stat.label} variants={fadeUp} className="text-center">
                <div className="text-3xl md:text-4xl font-serif font-bold text-chart-1 mb-1" data-testid={`text-stat-${stat.label.replace(/\s+/g, '-').toLowerCase()}`}>
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section id="features" className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
          >
            <motion.div variants={fadeUp} className="text-center mb-14">
              <Badge variant="outline" className="mb-4 font-mono text-xs">PLATFORM FEATURES</Badge>
              <h2 className="text-3xl md:text-4xl font-serif font-bold mb-4">
                Institutional-Grade Infrastructure
              </h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                Built with enterprise security, regulatory compliance, and seamless user experience at its core.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {features.map((f) => (
                <motion.div key={f.title} variants={fadeUp}>
                  <Card className="p-6 h-full hover-elevate cursor-default">
                    <f.icon className="w-8 h-8 text-chart-1 mb-4" />
                    <h3 className="font-semibold mb-2">{f.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <section id="properties" className="py-20 bg-card">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
          >
            <motion.div variants={fadeUp} className="text-center mb-14">
              <Badge variant="outline" className="mb-4 font-mono text-xs">FEATURED PROPERTIES</Badge>
              <h2 className="text-3xl md:text-4xl font-serif font-bold mb-4">
                Premium Qatar Properties
              </h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                Explore tokenized opportunities across Qatar's most prestigious developments.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-4">
              {[
                { img: "/images/property-lusail.png", name: "Lusail Marina Tower", location: "Lusail City", yield: "8.5%", price: "$125" },
                { img: "/images/property-pearl.png", name: "Pearl Waterfront Residences", location: "The Pearl-Qatar", yield: "7.8%", price: "$95" },
                { img: "/images/property-westbay.png", name: "West Bay Business Hub", location: "West Bay, Doha", yield: "9.2%", price: "$150" },
              ].map((p) => (
                <motion.div key={p.name} variants={fadeUp}>
                  <Card className="overflow-visible hover-elevate cursor-pointer" onClick={() => navigate("/dashboard/properties")}>
                    <div className="aspect-[4/3] overflow-hidden rounded-t-md">
                      <img src={p.img} alt={p.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-5">
                      <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
                        <h3 className="font-semibold">{p.name}</h3>
                        <Badge variant="secondary" className="text-xs font-mono">{p.yield} APY</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{p.location}</p>
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs text-muted-foreground">Token Price</span>
                        <span className="text-sm font-semibold text-chart-1">{p.price}</span>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
          >
            <motion.div variants={fadeUp} className="text-center mb-12">
              <Badge variant="outline" className="mb-4 font-mono text-xs">HOW IT WORKS</Badge>
              <h2 className="text-3xl md:text-4xl font-serif font-bold mb-4">
                Simple. Secure. Transparent.
              </h2>
            </motion.div>

            <div className="grid md:grid-cols-4 gap-6">
              {[
                { icon: FileCheck, step: "01", title: "Complete KYC", desc: "Verify your identity through our compliant onboarding process" },
                { icon: Building2, step: "02", title: "Select Property", desc: "Browse tokenized properties across Qatar's premium locations" },
                { icon: Wallet, step: "03", title: "Purchase Tokens", desc: "Buy fractional ownership tokens at institutional-grade pricing" },
                { icon: BarChart3, step: "04", title: "Earn Yields", desc: "Receive automated rental income distributions to your account" },
              ].map((s) => (
                <motion.div key={s.step} variants={fadeUp} className="text-center">
                  <div className="w-12 h-12 mx-auto mb-4 rounded-md bg-chart-1/10 flex items-center justify-center">
                    <s.icon className="w-5 h-5 text-chart-1" />
                  </div>
                  <div className="text-xs font-mono text-chart-1 mb-2">STEP {s.step}</div>
                  <h3 className="font-semibold mb-2">{s.title}</h3>
                  <p className="text-sm text-muted-foreground">{s.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-20 bg-card border-t border-border">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
          >
            <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-serif font-bold mb-4">
              Start Building Your Portfolio
            </motion.h2>
            <motion.p variants={fadeUp} className="text-muted-foreground mb-8 max-w-lg mx-auto">
              Join thousands of investors accessing Qatar's most exclusive real estate opportunities through blockchain-powered tokenization.
            </motion.p>
            <motion.div variants={fadeUp}>
              <Button size="lg" onClick={() => navigate("/dashboard")} data-testid="button-get-started">
                Get Started <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <footer className="py-10 border-t border-border">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Landmark className="w-5 h-5 text-chart-1" />
              <span className="font-serif font-semibold">QatarEstate Token</span>
            </div>
            <p className="text-xs text-muted-foreground">
              2026 QatarEstate Token. All rights reserved. Regulated tokenization platform.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
