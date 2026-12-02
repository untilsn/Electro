import SectionHeading from "@/components/common/SectionHeading";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PRODUCT_TABS } from "@/constants/productConstant";

import HomeProductCarousel from "../HomeProductCarousel";

/**
 * Mỗi tab gọi API riêng khi được mở lần đầu (TabsContent chỉ render tab đang chọn),
 * kết quả được cache nên quay lại tab cũ hiện ngay.
 * Chỉ có `pt` (không `pb`) vì khoảng cách dưới đã do wrapper của HomePage đảm nhiệm.
 */
const ProductTabsSection = () => (
  <section aria-label="Xu hướng sản phẩm" className="container pt-14 lg:pt-20">
    <SectionHeading title="Xu Hướng Sản Phẩm" className="mb-8 lg:mb-10" />

    <Tabs defaultValue={PRODUCT_TABS[0].value}>
      <TabsList>
        {PRODUCT_TABS.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value}>
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>

      {PRODUCT_TABS.map((tab) => (
        <TabsContent
          key={tab.value}
          value={tab.value}
          className="animate-in duration-300 fade-in-0"
        >
          <HomeProductCarousel query={tab.query} />
        </TabsContent>
      ))}
    </Tabs>
  </section>
);

export default ProductTabsSection;
