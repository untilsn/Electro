import type { ReactNode } from "react";

interface AuthHeaderProps {
  title: string;
  subtitle?: ReactNode;
}

const AuthHeader = ({ title, subtitle }: AuthHeaderProps) => (
  <div className="mb-5">
    <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">{title}</h1>
    {subtitle && <p className="mt-1.5 text-sm leading-relaxed font-light text-gray-500">{subtitle}</p>}
  </div>
);

export default AuthHeader;
