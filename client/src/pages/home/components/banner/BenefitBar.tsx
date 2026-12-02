import { BENEFIT_BAR } from "@/constants/bannerConstant";

/** Hàng cam kết dịch vụ: icon đường nét + tiêu đề đậm + mô tả mảnh, không khung */
const BenefitBar = () => (
  <section aria-label="Cam kết dịch vụ" className="container pt-14 lg:pt-16">
    <ul className="grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
      {BENEFIT_BAR.map(({ id, title, desc, icon: Icon }) => (
        <li key={id} className="flex items-center gap-4 px-2 lg:px-4">
          <Icon className="size-9 shrink-0 text-gray-800" weight="regular" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-[15px] font-semibold text-gray-800">{title}</p>
            <p className="text-sm font-light text-gray-500">{desc}</p>
          </div>
        </li>
      ))}
    </ul>
  </section>
);

export default BenefitBar;
