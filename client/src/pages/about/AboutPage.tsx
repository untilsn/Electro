import AppBreadcrumb from "@/components/common/AppBreadcrumb";
import PageHeader from "@/components/common/PageHeader";
import { ABOUT_FEATURES } from "@/constants/aboutConstant";
import { PATHS } from "@/routers/paths";

import AboutFeature from "./components/AboutFeature";
import Testimonials from "./components/Testimonials";
import WhoWeAre from "./components/WhoWeAre";

export default function AboutPage() {
  return (
    <>
      <PageHeader
        title="Về Chúng Tôi"
        subtitle="Nơi Công Nghệ Gặp Gỡ Trải Nghiệm Mua Sắm Tiện Lợi"
      />
      <AppBreadcrumb items={[{ label: "Trang chủ", to: PATHS.home }, { label: "Giới thiệu" }]} />

      <WhoWeAre />

      {/* Nền xám phủ toàn chiều ngang; nội dung bên trong vẫn nằm trong container */}
      <section aria-label="Câu chuyện của Electro" className="bg-gray-100">
        <div className="container">
          {ABOUT_FEATURES.map((feature, index) => (
            <div
              key={feature.number}
              className={index < ABOUT_FEATURES.length - 1 ? "border-b border-border" : undefined}
            >
              <AboutFeature feature={feature} reverse={index % 2 === 1} />
            </div>
          ))}
        </div>
      </section>

      <Testimonials />
    </>
  );
}
