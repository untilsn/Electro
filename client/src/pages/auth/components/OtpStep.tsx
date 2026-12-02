import { useId, useState, type FormEvent } from "react";
import { ArrowLeft, EnvelopeSimpleOpen } from "@phosphor-icons/react";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";

import { useCountdown } from "@/hooks/useCountdown";
import { PATHS } from "@/routers/paths";
import type { OtpSentResponse, VerifyEmailState } from "@/types/auth";
import { getErrorData, getErrorMessage } from "@/utils/error";
import { buildVerifyState, OTP_LENGTH } from "@/utils/otp";

import AuthHeader from "./AuthHeader";
import AuthSubmitButton from "./AuthSubmitButton";
import OtpInput from "./OtpInput";

/** 125 -> "02:05" */
const formatClock = (totalSeconds: number) => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
};

/** Các mã lỗi sau khi gặp thì mã hiện tại vô dụng -> bắt buộc xin mã mới */
const DEAD_OTP_CODES = ["OTP_LOCKED", "OTP_EXPIRED"];

interface OtpStepProps<T> {
  initial: VerifyEmailState;
  title: string;
  /** Gọi API kiểm tra OTP */
  verifyFn: (payload: { email: string; otp: string }) => Promise<T>;
  /** Gọi API gửi lại OTP */
  resendFn: (payload: { email: string }) => Promise<OtpSentResponse>;
  onVerified: (result: T) => void;
  /** Link "Dùng email khác" */
  otherEmailPath: string;
}

/**
 * Màn nhập OTP dùng chung cho xác minh tài khoản và quên mật khẩu:
 * 6 ô nhập, đếm ngược hiệu lực mã, gửi lại có cooldown, hiện lỗi "còn X lần thử".
 */
function OtpStep<T>({
  initial,
  title,
  verifyFn,
  resendFn,
  onVerified,
  otherEmailPath,
}: OtpStepProps<T>) {
  const errorId = useId();
  const { email } = initial;

  const [otp, setOtp] = useState("");
  // Đổi `key` của OtpInput để làm mới các ô và focus lại ô đầu sau khi nhập sai / gửi lại
  const [round, setRound] = useState(0);
  const [resendAt, setResendAt] = useState(initial.resendAt);
  const [expiresAt, setExpiresAt] = useState(initial.expiresAt);

  const verify = useMutation({ mutationFn: verifyFn, onSuccess: onVerified });
  const resend = useMutation({ mutationFn: resendFn });

  const resendLeft = useCountdown(resendAt).totalSeconds;
  const expiresLeft = useCountdown(expiresAt ?? 0).totalSeconds;

  const errorMessage = verify.error ? getErrorMessage(verify.error, "Xác minh thất bại") : undefined;
  const errorCode = getErrorData<{ code: string }>(verify.error)?.code;
  const needNewCode = errorCode !== undefined && DEAD_OTP_CODES.includes(errorCode);

  const resetInput = () => {
    setOtp("");
    setRound((value) => value + 1);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (otp.length !== OTP_LENGTH || verify.isPending) return;
    verify.mutate({ email, otp }, { onError: resetInput });
  };

  const handleResend = () =>
    resend.mutate(
      { email },
      {
        onSuccess: (data) => {
          const next = buildVerifyState(data.email, data);
          setResendAt(next.resendAt);
          setExpiresAt(next.expiresAt);
          verify.reset();
          resetInput();
          toast.success("Đã gửi mã OTP mới tới email của bạn");
        },
        onError: (error) => {
          // Server báo còn phải chờ bao lâu thì đồng bộ đồng hồ theo đó
          const retryAfter = getErrorData<{ retryAfter: number }>(error)?.retryAfter;
          if (retryAfter) setResendAt(Date.now() + retryAfter * 1000);
          toast.error(getErrorMessage(error, "Không thể gửi lại mã, vui lòng thử lại"));
        },
      },
    );

  return (
    <>
      <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-primary-light text-primary">
        <EnvelopeSimpleOpen weight="fill" className="size-6" aria-hidden="true" />
      </span>

      <AuthHeader
        title={title}
        subtitle={
          <>
            Nhập mã gồm {OTP_LENGTH} chữ số chúng tôi vừa gửi tới{" "}
            <span className="font-medium break-all text-gray-800">{email}</span>.
          </>
        }
      />

      <form onSubmit={handleSubmit} noValidate>
        <OtpInput
          key={round}
          value={otp}
          onChange={(value) => {
            setOtp(value);
            if (verify.isError) verify.reset();
          }}
          invalid={Boolean(errorMessage)}
          disabled={verify.isPending}
          describedBy={errorMessage ? errorId : undefined}
          autoFocus
        />

        <p id={errorId} role="alert" className="mt-2 min-h-4.5 text-xs leading-[18px] text-danger-hover">
          {errorMessage}
        </p>

        {expiresAt !== null && (
          <p className="mb-4 text-[13px] text-gray-500">
            {expiresLeft > 0 ? (
              <>
                Mã có hiệu lực trong{" "}
                <span className="font-medium text-gray-800 tabular-nums">
                  {formatClock(expiresLeft)}
                </span>
              </>
            ) : (
              "Mã đã hết hạn, hãy gửi lại mã mới."
            )}
          </p>
        )}

        <AuthSubmitButton
          loading={verify.isPending}
          disabled={otp.length !== OTP_LENGTH || needNewCode}
        >
          Xác minh
        </AuthSubmitButton>
      </form>

      <p className="mt-5 text-center text-sm font-light text-gray-800">
        Chưa nhận được mã?{" "}
        <button
          type="button"
          onClick={handleResend}
          disabled={resendLeft > 0 || resend.isPending}
          className="font-medium text-primary transition-colors outline-none hover:text-primary-hover hover:underline focus-visible:underline disabled:cursor-not-allowed disabled:text-gray-500 disabled:no-underline"
        >
          {resend.isPending
            ? "Đang gửi..."
            : resendLeft > 0
              ? `Gửi lại sau ${resendLeft}s`
              : "Gửi lại mã"}
        </button>
      </p>
      <p className="mt-1 text-center text-[13px] font-light text-gray-500">
        Kiểm tra cả hộp thư rác nếu bạn chưa thấy email.
      </p>

      <div className="mt-5 flex items-center justify-between text-sm">
        <Link
          to={PATHS.login}
          className="inline-flex items-center gap-1.5 font-medium text-gray-800 transition-colors hover:text-primary"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Về đăng nhập
        </Link>
        <Link
          to={otherEmailPath}
          replace
          className="font-medium text-gray-800 transition-colors hover:text-primary"
        >
          Dùng email khác
        </Link>
      </div>
    </>
  );
}

export default OtpStep;
