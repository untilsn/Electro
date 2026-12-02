import { useId } from "react";
import { yupResolver } from "@hookform/resolvers/yup";
import { ArrowRight } from "@phosphor-icons/react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { newsletterSchema, type NewsletterValues } from "@/validator/newsletterValidator";

const NewsletterForm = () => {
  const inputId = useId();
  const errorId = `${inputId}-error`;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NewsletterValues>({
    resolver: yupResolver(newsletterSchema),
    defaultValues: { email: "" },
  });

  // TEMPLATE: chưa gọi API – khi có endpoint đăng ký nhận tin thì thay phần toast bằng mutation
  const onSubmit = ({ email }: NewsletterValues) => {
    toast.success(`Đã đăng ký nhận ưu đãi cho ${email}`);
    reset();
  };

  return (
    <div className="flex flex-col items-center px-2 py-2 text-center md:px-8">
      <h2 className="text-2xl font-medium text-gray-800 sm:text-3xl">Nhận Ưu Đãi Mới Nhất</h2>
      <p className="mt-2 text-sm leading-relaxed font-light text-gray-500 sm:text-base">
        và nhận ngay voucher <span className="text-primary">200.000đ</span>
        <br className="hidden sm:block" /> cho lần mua sắm đầu tiên
      </p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 w-full max-w-sm">
        <div
          className={cn(
            "flex h-12 items-center overflow-hidden rounded-full border bg-white p-1 transition-shadow focus-within:ring-[3px] focus-within:ring-ring/40",
            errors.email ? "border-danger" : "border-input",
          )}
        >
          <label htmlFor={inputId} className="sr-only">
            Địa chỉ email
          </label>
          <input
            id={inputId}
            type="email"
            autoComplete="email"
            placeholder="Nhập địa chỉ email của bạn"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? errorId : undefined}
            className="h-full min-w-0 flex-1 bg-transparent pr-2 pl-5 text-sm font-light text-gray-800 outline-none placeholder:text-gray-500"
            {...register("email")}
          />
          <Button
            type="submit"
            aria-label="Đăng ký nhận ưu đãi"
            className="size-10 shrink-0 rounded-full px-0 has-[>svg]:px-0"
          >
            <ArrowRight className="size-5" aria-hidden="true" />
          </Button>
        </div>

        <p id={errorId} role="alert" className="mt-2 min-h-5 text-left text-sm text-danger-hover">
          {errors.email?.message}
        </p>
      </form>
    </div>
  );
};

export default NewsletterForm;
