import { Phone } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import { Logo } from "@/components/common/logo";
import { FOOTER_COLUMNS, FOOTER_DESCRIPTION } from "@/constants/footerConstant";
import { HEADER_CONTACT } from "@/constants/headerConstant";

const Footer = () => (
  <footer className="border-t border-border bg-white">
    <div className="container grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
      {/* Thương hiệu + hotline */}
      <div>
        <Logo variant="dark" />
        <p className="mt-5 max-w-xs text-sm leading-relaxed font-light text-gray-500">
          {FOOTER_DESCRIPTION}
        </p>

        <a
          href={HEADER_CONTACT.href}
          className="group mt-5 flex max-w-xs items-center gap-4 border border-border p-4 transition-colors hover:border-primary"
        >
          <Phone weight="fill" className="size-7 shrink-0 text-primary" aria-hidden="true" />
          <span>
            <span className="block text-xs font-light text-gray-500">Có thắc mắc? Gọi 24/7</span>
            <span className="block text-xl text-gray-800">{HEADER_CONTACT.label}</span>
          </span>
        </a>
      </div>

      {/* Các cột liên kết */}
      {FOOTER_COLUMNS.map((column) => (
        <nav key={column.id} aria-labelledby={`footer-${column.id}`}>
          <h3 id={`footer-${column.id}`} className="mb-5 text-base font-semibold text-gray-800">
            {column.title}
          </h3>
          <ul className="space-y-3">
            {column.links.map((link) => (
              <li key={link.url}>
                <Link
                  to={link.url}
                  className="text-sm font-light text-gray-500 transition-colors hover:text-primary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ))}
    </div>

    {/* Thanh dưới: bản quyền + phương thức thanh toán */}
    {/* <div className="border-t border-border">
      <div className="container flex flex-col items-center justify-between gap-3 py-4 sm:flex-row">
        <p className="text-xs font-light text-gray-500">
          © {new Date().getFullYear()} FoneZone. All rights reserved.
        </p>

        <ul className="flex items-center gap-2" aria-label="Phương thức thanh toán">
          {PAYMENT_METHODS.map((method) => (
            <li key={method.id}>
              <img
                src={method.image}
                alt={method.name}
                loading="lazy"
                decoding="async"
                className={method.className}
              />
            </li>
          ))}
        </ul>
      </div>
    </div> */}
  </footer>
);

export default Footer;
