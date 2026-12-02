import { BannerSection, BenefitBar, PromoBanner } from "./components/banner";
import { BrandSection } from "./components/brands";
import { DealsSection } from "./components/deals";
import { SocialNewsletterSection } from "./components/newsletter";
import { ProductTabsSection } from "./components/product-tabs";
import { TrendingSection } from "./components/trending";

export default function HomePage() {
  return (
    <div className="pt-10 pb-14 lg:pb-20">
      <BannerSection />
      <ProductTabsSection />
      <PromoBanner />
      <DealsSection />
      <BrandSection />
      <TrendingSection />
      <BenefitBar />
      <SocialNewsletterSection />
    </div>
  );
}
