import toast from "react-hot-toast";

import type { BulkResult } from "@/types/common";
import { getErrorMessage } from "@/utils/error";

/** Chạy một thao tác cho từng id song song, gom kết quả thành công / thất bại */
export const runBulk = async (
  ids: string[],
  task: (id: string) => Promise<unknown>,
): Promise<BulkResult> => {
  const results = await Promise.allSettled(ids.map(task));
  const failed = results.filter((result): result is PromiseRejectedResult => result.status === "rejected");
  return {
    succeeded: results.length - failed.length,
    failed: failed.length,
    firstError: failed[0]?.reason,
  };
};

/** Báo kết quả thao tác hàng loạt: "Đã ẩn 3 sản phẩm" / "2 sản phẩm không ẩn được: lý do" */
export const reportBulk = (result: BulkResult, verb: string, unit: string) => {
  if (result.succeeded > 0) toast.success(`Đã ${verb} ${result.succeeded} ${unit}`);
  if (result.failed > 0) {
    toast.error(`${result.failed} ${unit} không ${verb} được: ${getErrorMessage(result.firstError)}`, {
      duration: 6000,
    });
  }
};
