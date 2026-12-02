import BackLink from "@/components/common/BackLink";
import { PATHS } from "@/routers/paths";

import BrandForm from "./components/BrandForm";

/** /brands/create */
export default function BrandCreatePage() {
  return (
    <div className="space-y-5">
      <BackLink to={PATHS.brands}>Thương hiệu</BackLink>
      <BrandForm mode="create" />
    </div>
  );
}
