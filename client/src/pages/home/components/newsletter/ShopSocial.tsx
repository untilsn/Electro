import { SOCIAL_LINKS } from "@/constants/socialConstant";

const ShopSocial = () => (
  <div className="flex flex-col items-center px-2 py-2 text-center md:px-8">
    <h2 className="text-2xl font-medium text-gray-800 sm:text-3xl">Theo Dõi Chúng Tôi</h2>
    <p className="mt-2 max-w-sm text-sm leading-relaxed font-light text-gray-500 sm:text-base">
      Cập nhật xu hướng công nghệ, mẹo sử dụng và ưu đãi mới nhất trên các kênh mạng xã hội của
      chúng tôi.
    </p>

    <ul className="mt-6 flex flex-wrap items-center justify-center gap-3">
      {SOCIAL_LINKS.map(({ id, name, url, icon: Icon, className }) => (
        <li key={id}>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={name}
            className={`flex size-11 items-center justify-center rounded-full text-white transition-all duration-300 outline-none hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/50 ${className}`}
          >
            <Icon weight="fill" className="size-5" aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  </div>
);

export default ShopSocial;
