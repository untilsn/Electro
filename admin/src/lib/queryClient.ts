import { QueryCache, QueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { getErrorMessage } from "@/utils/error";

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    // Chỉ báo toast khi refetch nền thất bại (đã có dữ liệu cũ); lỗi lần đầu để component tự hiển thị
    onError: (error, query) => {
      if (query.state.data !== undefined) toast.error(getErrorMessage(error));
    },
  }),
  defaultOptions: {
    queries: { staleTime: 60_000, retry: 1, refetchOnWindowFocus: false },
  },
});
