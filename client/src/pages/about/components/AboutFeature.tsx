import { cn } from "@/lib/utils";
import type { AboutFeatureData } from "@/constants/aboutConstant";

interface AboutFeatureProps {
  feature: AboutFeatureData;
  /** Đảo vị trí: ảnh bên trái, chữ bên phải (desktop) */
  reverse?: boolean;
}

/** Một khối giới thiệu: số mờ + nhãn + tiêu đề + mô tả bên cạnh ảnh bo tròn */
const AboutFeature = ({ feature, reverse = false }: AboutFeatureProps) => (
  <div className="grid items-center gap-10 py-14 lg:grid-cols-2 lg:gap-16 lg:py-24">
    <div className={cn(reverse && "lg:order-2")}>
      <div className="flex items-end gap-4">
        <span
          aria-hidden="true"
          className="text-7xl leading-none font-bold text-gray-400/60 select-none lg:text-9xl"
        >
          {feature.number}
        </span>
        <span
          className={cn(
            "pb-2 text-base font-semibold tracking-wide uppercase lg:pb-3",
            feature.labelClassName,
          )}
        >
          {feature.label}
        </span>
      </div>

      <h2 className="mt-6 text-3xl leading-tight font-bold text-gray-800 lg:text-4xl">
        {feature.title}
      </h2>
      <p className="mt-2 text-xl font-medium text-gray-600">{feature.subtitle}</p>
      <p className="mt-6 text-base leading-relaxed font-light text-gray-700">
        {feature.description}
      </p>
      <span aria-hidden="true" className="mt-8 block h-px w-24 bg-primary" />
    </div>

    <img
      src={feature.image}
      alt={feature.imageAlt}
      loading="lazy"
      decoding="async"
      className={cn(
        "aspect-square w-full max-w-130 rounded-[28px] object-cover shadow-md",
        reverse ? "lg:justify-self-start" : "lg:justify-self-end",
      )}
    />
  </div>
);

export default AboutFeature;
