import { useState } from "react";
import { CircleNotch, FloppyDisk, SealCheck } from "@phosphor-icons/react";
import toast from "react-hot-toast";
import { Link, useNavigate, useParams } from "react-router-dom";

import BackLink from "@/components/common/BackLink";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import ImageThumb from "@/components/common/ImageThumb";
import SwitchField from "@/components/common/SwitchField";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { useBrand, useSetBrandStatus } from "@/hooks/useBrands";
import { PATHS } from "@/routers/paths";
import { getErrorMessage } from "@/utils/error";
import { formatNumber } from "@/utils/format";

import { BrandPageError, BrandPageSkeleton } from "./components/BrandPageShell";
import BrandStatusBadge from "./components/BrandStatusBadge";

/** /brands/:id/status – đổi trạng thái hiển thị (trang riêng; chỉ khi ẩn mới có modal cảnh báo) */
export default function BrandStatusPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: brand, isPending, error, refetch } = useBrand(id);
  const setStatus = useSetBrandStatus();

  // null = chưa đổi gì (đang theo trạng thái hiện tại của thương hiệu)
  const [chosen, setChosen] = useState<boolean | null>(null);
  const [confirmHide, setConfirmHide] = useState(false);

  if (isPending || !brand) {
    return (
      <div className="space-y-5">
        <BackLink to={PATHS.brands}>Thương hiệu</BackLink>
        {isPending ? (
          <BrandPageSkeleton />
        ) : (
          <BrandPageError error={error} onRetry={() => void refetch()} />
        )}
      </div>
    );
  }

  const value = chosen ?? brand.isActive;
  const changed = value !== brand.isActive;
  const detailPath = PATHS.brandDetail(brand.id);

  const save = async () => {
    try {
      await setStatus.mutateAsync({ id: brand.id, isActive: value });
      toast.success(value ? "Đã hiển thị thương hiệu" : "Đã ẩn thương hiệu");
      navigate(detailPath, { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
      throw err;
    }
  };

  // Ẩn thương hiệu ảnh hưởng tới cửa hàng -> xác nhận trước; hiển thị lại thì lưu luôn
  const handleSave = () => {
    if (value) void save().catch(() => undefined);
    else setConfirmHide(true);
  };

  return (
    <div className="space-y-5">
      <BackLink to={detailPath}>{brand.name}</BackLink>

      <Card className="mx-auto max-w-2xl space-y-6">
        <div className="flex items-center gap-4">
          <ImageThumb
            src={brand.logo}
            alt={brand.name}
            fallbackIcon={SealCheck}
            className="size-14 rounded-2xl border border-border/60 bg-white object-contain p-1.5"
          />
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-lg font-semibold">{brand.name}</h2>
            <p className="font-mono text-xs text-muted-foreground">/{brand.slug}</p>
          </div>
          <div className="text-right text-xs text-muted-foreground">
            Hiện tại
            <div className="mt-1">
              <BrandStatusBadge isActive={brand.isActive} />
            </div>
          </div>
        </div>

        <div className="space-y-4 border-t border-border pt-5">
          <CardHeader className="mb-0">
            <CardTitle className="text-base">Hiển thị ở cửa hàng</CardTitle>
          </CardHeader>
          <SwitchField
            variant="card"
            title={value ? "Đang hiển thị" : "Đang ẩn"}
            description={
              value
                ? "Khách hàng thấy thương hiệu ở bộ lọc và trang cửa hàng."
                : "Thương hiệu biến mất khỏi cửa hàng. Dữ liệu và sản phẩm vẫn được giữ nguyên."
            }
            checked={value}
            onCheckedChange={setChosen}
          />
        </div>

        {changed && !value && (
          <p className="rounded-xl bg-warning/10 px-4 py-3 text-sm text-warning" role="status">
            {brand.productCount > 0
              ? `${formatNumber(brand.productCount)} sản phẩm thuộc thương hiệu này sẽ không còn lọc được theo thương hiệu ở cửa hàng.`
              : "Thương hiệu chưa có sản phẩm nào nên không ảnh hưởng tới cửa hàng."}
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-5">
          <Link to={detailPath} className={buttonVariants({ variant: "outline" })}>
            Hủy
          </Link>
          <Button disabled={!changed || setStatus.isPending} onClick={handleSave}>
            {setStatus.isPending ? (
              <CircleNotch className="animate-spin" />
            ) : (
              <FloppyDisk weight="bold" />
            )}
            Lưu trạng thái
          </Button>
        </div>
      </Card>

      <ConfirmDialog
        open={confirmHide}
        onOpenChange={setConfirmHide}
        tone="warning"
        title={`Ẩn thương hiệu “${brand.name}”?`}
        description={
          <div className="space-y-2">
            <p>Khách hàng sẽ không còn thấy thương hiệu này ở cửa hàng.</p>
            {brand.productCount > 0 && (
              <p>
                Ảnh hưởng tới{" "}
                <strong className="text-foreground">
                  {formatNumber(brand.productCount)} sản phẩm
                </strong>{" "}
                thuộc thương hiệu. Bạn có thể hiển thị lại bất cứ lúc nào.
              </p>
            )}
          </div>
        }
        confirmLabel="Ẩn thương hiệu"
        onConfirm={save}
      />
    </div>
  );
}
