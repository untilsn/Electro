import { IMAGES } from "@/constants/images";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  className?: string;
}

/** Dải tiêu đề đầu trang (ảnh nền + tên trang), dùng chung cho About, Shop... */
const PageHeader = ({ title, subtitle, className }: PageHeaderProps) => (
  <section
    className={cn(
      "relative isolate flex min-h-40 items-center justify-center overflow-hidden bg-gray-200 text-center",
      className,
    )}
  >
    <img
      src={IMAGES.common.pageHeader}
      alt=""
      aria-hidden="true"
      className="absolute inset-0 -z-10 size-full object-cover"
    />

    <div className="container py-10">
      <h1 className="text-3xl font-semibold text-gray-800 md:text-4xl">{title}</h1>
      {subtitle && <p className="mt-2 font-light text-gray-600">{subtitle}</p>}
    </div>
  </section>
);

export default PageHeader;
