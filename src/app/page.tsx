import { PromoBar } from "@/components/PromoBar";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { Pricing } from "@/components/Pricing";
import { PromoBanner } from "@/components/PromoBanner";
import { ToolShowcase } from "@/components/ToolShowcase";
import { FeatureRows } from "@/components/FeatureRows";
import { AiAssistants } from "@/components/AiAssistants";
import { AiAgent } from "@/components/AiAgent";
import { CustomerGallery } from "@/components/CustomerGallery";
import { Faq } from "@/components/Faq";
import { ClosingCta } from "@/components/ClosingCta";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <>
      <a href="#konten" className="skip-link">
        Lewati ke konten
      </a>
      <PromoBar />
      <Navbar />
      <main id="konten">
        <Hero />
        <Pricing />
        <PromoBanner />
        <ToolShowcase />
        <FeatureRows />
        <AiAssistants />
        <AiAgent />
        <CustomerGallery />
        <Faq />
        <ClosingCta />
      </main>
      <Footer />
    </>
  );
}
