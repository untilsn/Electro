import {
  ArrowCounterClockwiseIcon,
  HeadsetIcon,
  ShieldCheckIcon,
  TruckIcon,
  type Icon,
} from "@phosphor-icons/react";

import { HEADER_CONTACT } from "@/constants/headerConstant";

interface Perk {
  Icon: Icon;
  title: string;
  text: string;
  /** Màu ô icon */
  tile: string;
}

const PERKS: Perk[] = [
  {
    Icon: TruckIcon,
    title: "Giao hàng nhanh",
    text: "Toàn quốc trong 1–5 ngày làm việc",
    tile: "bg-danger-light text-danger-hover",
  },
  {
    Icon: HeadsetIcon,
    title: "Gọi cho chúng tôi",
    text: HEADER_CONTACT.label,
    tile: "bg-primary-light text-primary-dark",
  },
  {
    Icon: ArrowCounterClockwiseIcon,
    title: "Đổi trả trong 7 ngày",
    text: "Nếu sản phẩm lỗi do nhà sản xuất",
    tile: "bg-success-light text-success-hover",
  },
  {
    Icon: ShieldCheckIcon,
    title: "Bảo hành chính hãng",
    text: "Theo quy định của nhà sản xuất",
    tile: "bg-gray-200 text-gray-700",
  },
];

/** Dải 4 ô tiện ích dưới giỏ hàng (giao hàng, hỗ trợ, đổi trả, bảo hành) */
const CartPerks = () => (
  <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
    {PERKS.map(({ Icon: PerkIcon, title, text, tile }) => (
      <li key={title} className="flex items-center gap-4 border border-border bg-white p-4">
        <span className={`flex size-12 shrink-0 items-center justify-center ${tile}`}>
          <PerkIcon className="size-6" weight="fill" aria-hidden="true" />
        </span>

        <div className="min-w-0">
          <p className="font-medium text-gray-800">{title}</p>
          <p className="text-sm font-light text-gray-500">{text}</p>
        </div>
      </li>
    ))}
  </ul>
);

export default CartPerks;
