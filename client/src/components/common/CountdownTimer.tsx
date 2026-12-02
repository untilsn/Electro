import { Fragment } from "react";

import { useCountdown } from "@/hooks/useCountdown";
import { cn } from "@/lib/utils";

const UNITS = [
  { key: "days", label: "Ngày" },
  { key: "hours", label: "Giờ" },
  { key: "minutes", label: "Phút" },
  { key: "seconds", label: "Giây" },
] as const;

const pad = (value: number) => String(value).padStart(2, "0");

interface CountdownTimerProps {
  endsAt: Date | number | string;
  className?: string;
}

const CountdownTimer = ({ endsAt, className }: CountdownTimerProps) => {
  const time = useCountdown(endsAt);

  return (
    <div
      role="timer"
      aria-label="Thời gian còn lại"
      className={cn("flex items-start gap-2 sm:gap-3", className)}
    >
      {UNITS.map(({ key, label }, index) => (
        <Fragment key={key}>
          {index > 0 && (
            <span aria-hidden="true" className="mt-2.5 text-xl font-semibold text-gray-800">
              :
            </span>
          )}
          <div className="flex flex-col items-center gap-1.5">
            <span className="flex h-12 min-w-12 items-center justify-center rounded-[10px] bg-primary px-2 text-2xl font-semibold text-primary-foreground tabular-nums sm:h-14 sm:min-w-14 sm:text-3xl">
              {pad(time[key])}
            </span>
            <span className="text-xs font-light text-gray-500">{label}</span>
          </div>
        </Fragment>
      ))}
    </div>
  );
};

export default CountdownTimer;
