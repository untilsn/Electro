import { Link } from "react-router-dom";

import { BRANDS } from "@/constants/brandConstant";

/** Dải logo thương hiệu: 2 cột (mobile) → 3 cột (sm) → 5 cột (lg) */
const BrandSection = () => (
  <section aria-label="Thương hiệu" className="container pt-14 lg:pt-20">
    <ul className="grid grid-cols-2 items-center gap-x-6 gap-y-8 border-b border-border pb-12 sm:grid-cols-3 lg:grid-cols-5 lg:pb-14">
      {BRANDS.map((brand) => (
        <li key={brand.id} className="flex justify-center">
          <Link
            to={`/shop?brand=${brand.slug}`}
            aria-label={`Xem sản phẩm thương hiệu ${brand.name}`}
            className="flex h-14 w-full items-center justify-center opacity-60 transition-opacity duration-300 outline-none hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <img
              src={brand.logo}
              alt={brand.name}
              loading="lazy"
              decoding="async"
              className="max-h-12 w-28 object-contain"
            />
          </Link>
        </li>
      ))}
    </ul>
  </section>
);

export default BrandSection;
