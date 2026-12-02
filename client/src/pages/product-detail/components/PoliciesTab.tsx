import {
  ArrowCounterClockwiseIcon,
  CreditCardIcon,
  FileTextIcon,
  ShieldCheckIcon,
  TruckIcon,
  type Icon as PhosphorIcon,
} from "@phosphor-icons/react";

import { POLICY_SECTIONS, type PolicyId } from "@/constants/policyConstant";

const POLICY_ICONS: Record<PolicyId, PhosphorIcon> = {
  shipping: TruckIcon,
  returns: ArrowCounterClockwiseIcon,
  warranty: ShieldCheckIcon,
  payment: CreditCardIcon,
  terms: FileTextIcon,
};

/** Tab "Chính sách & điều khoản": vận chuyển, đổi trả, bảo hành, thanh toán, điều khoản */
const PoliciesTab = () => (
  <div className="grid gap-6 md:grid-cols-2">
    {POLICY_SECTIONS.map((section) => {
      const Icon = POLICY_ICONS[section.id];

      return (
        <section key={section.id} aria-labelledby={`policy-${section.id}`} className="border border-border p-5">
          <h2 id={`policy-${section.id}`} className="mb-3 flex items-center gap-2 text-base font-semibold text-gray-800">
            <Icon className="size-5 text-primary-dark" aria-hidden="true" />
            {section.title}
          </h2>

          <ul className="flex list-disc flex-col gap-2 pl-5 text-sm leading-6 font-light text-gray-600 marker:text-primary-dark">
            {section.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      );
    })}
  </div>
);

export default PoliciesTab;
