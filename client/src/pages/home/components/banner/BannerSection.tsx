import { SUB_BANNERS } from "@/constants/bannerConstant";

import MainBannerCarousel from "./MainBannerCarousel";
import SubBanner from "./SubBanner";

/**
 * Desktop : carousel (8 cột) + 3 banner phụ xếp dọc (4 cột), cao bằng nhau.
 * Tablet  : carousel trên, 3 banner phụ xếp hàng ngang bên dưới.
 * Mobile  : tất cả xếp dọc.
 */
const BannerSection = () => (
  <section aria-label="Banner ưu đãi" className="container">
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <MainBannerCarousel className="lg:col-span-8" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-4 lg:grid-cols-1 lg:grid-rows-3">
        {SUB_BANNERS.map((banner) => (
          <SubBanner key={banner.id} {...banner} />
        ))}
      </div>
    </div>
  </section>
);

export default BannerSection;
