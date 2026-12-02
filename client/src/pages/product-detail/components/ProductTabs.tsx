import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ProductDetail } from "@/types/shop";

import { isTabValue, type TabValue } from "../tabs";

import PoliciesTab from "./PoliciesTab";
import ReviewsTab from "./reviews/ReviewsTab";
import SpecificationsTab from "./SpecificationsTab";

interface ProductTabsProps {
  product: ProductDetail;
  value: TabValue;
  onValueChange: (value: TabValue) => void;
}

const TABS: { value: TabValue; label: (product: ProductDetail) => string }[] = [
  { value: "reviews", label: (product) => `Đánh giá (${product.ratingCount})` },
  { value: "specs", label: () => "Thông số kỹ thuật" },
  { value: "policies", label: () => "Chính sách & điều khoản" },
];

const TRIGGER_CLASS =
  "flex-1 shrink px-2 text-center text-sm leading-tight whitespace-normal sm:flex-none sm:shrink-0 sm:px-8 sm:text-lg sm:whitespace-nowrap";

/** Phần dưới sản phẩm: Đánh giá | Thông số kỹ thuật | Chính sách & điều khoản */
const ProductTabs = ({ product, value, onValueChange }: ProductTabsProps) => (
  <Tabs value={value} onValueChange={(next) => isTabValue(next) && onValueChange(next)}>
    // Không dùng overflow-x-auto: trên màn hình hẹp 3 tab chia đều chiều ngang và chữ tự xuống
    dòng, // nên không còn thanh cuộn (gạch chân after:-bottom-px cũng không làm hiện thanh cuộn dọc
    nữa)
    <TabsList className="justify-center">
      {TABS.map(({ value, label }) => (
        <TabsTrigger key={value} value={value} className={TRIGGER_CLASS}>
          {label(product)}
        </TabsTrigger>
      ))}
    </TabsList>
    <TabsContent value="reviews" className="animate-in duration-300 fade-in-0">
      <ReviewsTab product={product} />
    </TabsContent>
    <TabsContent value="specs" className="animate-in duration-300 fade-in-0">
      <SpecificationsTab product={product} />
    </TabsContent>
    <TabsContent value="policies" className="animate-in duration-300 fade-in-0">
      <PoliciesTab />
    </TabsContent>
  </Tabs>
);

export default ProductTabs;
