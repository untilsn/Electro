import { Star } from "@phosphor-icons/react";

import ComingSoon from "@/components/common/ComingSoon";

export default function ReviewsPage() {
  return (
    <ComingSoon
      icon={Star}
      title="Kiểm duyệt đánh giá"
      description="Cần thêm API admin cho đánh giá ở server."
    />
  );
}
