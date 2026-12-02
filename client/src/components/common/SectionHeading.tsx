import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  /** Tiêu đề chính */
  title: string;
  /** Mô tả ngắn bên dưới (tuỳ chọn) */
  subtitle?: string;
  align?: "center" | "left";
  /** Thẻ heading để giữ đúng cấu trúc tiêu đề của trang */
  as?: "h1" | "h2" | "h3";
  className?: string;
}

const SectionHeading = ({
  title,
  subtitle,
  align = "center",
  as: Heading = "h2",
  className,
}: SectionHeadingProps) => (
  <div
    className={cn(
      "flex flex-col gap-2",
      align === "center" ? "items-center text-center" : "items-start text-left",
      className,
    )}
  >
    <Heading className="text-2xl font-bold text-gray-800 sm:text-3xl">{title}</Heading>
    {subtitle && (
      <p className="max-w-xl text-sm font-light text-gray-500 sm:text-base">{subtitle}</p>
    )}
  </div>
);

export default SectionHeading;
