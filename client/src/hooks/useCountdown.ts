import { useSyncExternalStore } from "react";

// Mỗi giây báo React render lại 1 lần; nguồn thời gian nằm ngoài component nên không vi phạm "pure render"
const subscribe = (onChange: () => void) => {
  const id = window.setInterval(onChange, 1000);
  return () => window.clearInterval(id);
};
const getNowInSeconds = () => Math.floor(Date.now() / 1000);

/** Đếm ngược tới `endsAt`; hết giờ thì giữ nguyên 0 */
export const useCountdown = (endsAt: Date | number | string) => {
  const now = useSyncExternalStore(subscribe, getNowInSeconds, getNowInSeconds);
  const end = Math.floor(new Date(endsAt).getTime() / 1000);
  const total = Math.max(0, end - now);

  return {
    /** Tổng số giây còn lại */
    totalSeconds: total,
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
    isExpired: total === 0,
  };
};
