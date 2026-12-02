import { useState } from "react";

import SectionHeading from "@/components/common/SectionHeading";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TRENDING_LIMIT, TRENDING_SORT } from "@/constants/trendingConstant";
import { useCategoriesQuery } from "@/pages/products/hooks/useShopData";

import HomeProductCarousel from "../HomeProductCarousel";
import TrendingPromoCard from "./TrendingPromoCard";

const ALL = "all";

/**
 * Tiêu đề bên trái + bộ lọc danh mục bên phải (shadcn Tabs).
 * Danh mục lấy từ API; mỗi tab gọi API riêng khi mở lần đầu và được cache.
 * Desktop: thẻ promo (1 cột) + carousel 4 sản phẩm/trang · Mobile/tablet: promo cả hàng, carousel 2 sản phẩm/trang.
 */
const TrendingSection = () => {
  const { data: categories = [] } = useCategoriesQuery();
  const [active, setActive] = useState(ALL);

  // Chưa tải được danh mục vẫn hiện tab "Tất cả"
  const tabs = [{ value: ALL, label: "Tất cả" }, ...categories.map((c) => ({ value: c.slug, label: c.name }))];

  return (
    <section
      aria-label="Sản phẩm thịnh hành"
      className="container border-b border-border py-14 lg:py-16"
    >
      <Tabs value={active} onValueChange={setActive} className="gap-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading as="h2" align="left" title="Sản Phẩm Thịnh Hành" />

          {/* Bộ lọc dạng chữ in hoa nhỏ, không có đường kẻ xám; mobile cuộn ngang nếu thiếu chỗ */}
          <TabsList className="w-auto max-w-full [scrollbar-width:none] justify-start overflow-x-auto border-b-0 lg:justify-end">
            {tabs.map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="px-3 pt-1 pb-2 text-sm font-normal whitespace-nowrap uppercase after:bottom-0 focus-visible:text-primary focus-visible:ring-0 focus-visible:after:scale-x-100 sm:px-4 sm:text-sm"
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          <TrendingPromoCard className="col-span-2 lg:col-span-1" />

          {tabs.map((tab) => (
            <TabsContent
              key={tab.value}
              value={tab.value}
              // -my-4 bù lại `py-4` của carousel (chừa chỗ cho bóng đổ) để thẻ sản phẩm vẫn thẳng hàng với thẻ promo
              className="col-span-2 -my-4 min-w-0 animate-in duration-300 fade-in-0 lg:col-span-4"
            >
              <HomeProductCarousel
                query={{
                  sort: TRENDING_SORT,
                  limit: TRENDING_LIMIT,
                  category: tab.value === ALL ? undefined : tab.value,
                }}
                itemClassName="basis-1/2 lg:basis-1/4"
              />
            </TabsContent>
          ))}
        </div>
      </Tabs>
    </section>
  );
};

export default TrendingSection;
