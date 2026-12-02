import { useState } from "react";
import { CircleNotch, Folders, FloppyDisk } from "@phosphor-icons/react";
import toast from "react-hot-toast";
import { Link, useNavigate, useParams } from "react-router-dom";

import BackLink from "@/components/common/BackLink";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import ImageThumb from "@/components/common/ImageThumb";
import SwitchField from "@/components/common/SwitchField";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { useCategory, useSetCategoryStatus } from "@/hooks/useCategories";
import { PATHS } from "@/routers/paths";
import { getErrorMessage } from "@/utils/error";
import { formatNumber } from "@/utils/format";

import { CategoryPageError, CategoryPageSkeleton } from "./components/CategoryPageShell";
import CategoryStatusBadge from "./components/CategoryStatusBadge";

/** /categories/:id/status – đổi trạng thái hiển thị (trang riêng; chỉ khi ẩn mới có modal cảnh báo) */
export default function CategoryStatusPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: category, isPending, error, refetch } = useCategory(id);
  const setStatus = useSetCategoryStatus();

  // null = chưa đổi gì (đang theo trạng thái hiện tại của danh mục)
  const [chosen, setChosen] = useState<boolean | null>(null);
  const [confirmHide, setConfirmHide] = useState(false);

  if (isPending || !category) {
    return (
      <div className="space-y-5">
        <BackLink to={PATHS.categories}>Danh mục</BackLink>
        {isPending ? (
          <CategoryPageSkeleton />
        ) : (
          <CategoryPageError error={error} onRetry={() => void refetch()} />
        )}
      </div>
    );
  }

  const value = chosen ?? category.isActive;
  const changed = value !== category.isActive;
  const detailPath = PATHS.categoryDetail(category.id);

  const save = async () => {
    try {
      await setStatus.mutateAsync({ id: category.id, isActive: value });
      toast.success(value ? "Đã hiển thị danh mục" : "Đã ẩn danh mục");
      navigate(detailPath, { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
      throw err;
    }
  };

  // Ẩn danh mục ảnh hưởng tới cửa hàng -> xác nhận trước; hiển thị lại thì lưu luôn
  const handleSave = () => {
    if (value) void save().catch(() => undefined);
    else setConfirmHide(true);
  };

  return (
    <div className="space-y-5">
      <BackLink to={detailPath}>{category.name}</BackLink>

      <Card className="mx-auto max-w-2xl space-y-6">
        <div className="flex items-center gap-4">
          <ImageThumb
            src={category.image}
            alt={category.name}
            fallbackIcon={Folders}
            className="size-14 rounded-2xl"
          />
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-lg font-semibold">{category.name}</h2>
            <p className="font-mono text-xs text-muted-foreground">/shop/{category.slug}</p>
          </div>
          <div className="text-right text-xs text-muted-foreground">
            Hiện tại
            <div className="mt-1">
              <CategoryStatusBadge isActive={category.isActive} />
            </div>
          </div>
        </div>

        <div className="space-y-4 border-t border-border pt-5">
          <CardHeader className="mb-0">
            <CardTitle className="text-base">Hiển thị ở cửa hàng</CardTitle>
          </CardHeader>
          <SwitchField
            title={value ? "Đang hiển thị" : "Đang ẩn"}
            description={
              value
                ? "Khách hàng thấy danh mục ở menu, trang cửa hàng và bộ lọc."
                : "Danh mục biến mất khỏi cửa hàng. Dữ liệu vẫn được giữ nguyên."
            }
            checked={value}
            onCheckedChange={setChosen}
            variant="card"
          />
        </div>

        {changed && !value && (
          <p className="rounded-xl bg-warning/10 px-4 py-3 text-sm text-warning" role="status">
            {category.productCount > 0
              ? `${formatNumber(category.productCount)} sản phẩm thuộc danh mục này cũng sẽ không còn truy cập được từ danh mục ở cửa hàng.`
              : "Danh mục chưa có sản phẩm nào nên không ảnh hưởng tới cửa hàng."}
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-5">
          <Link to={detailPath} className={buttonVariants({ variant: "outline" })}>
            Hủy
          </Link>
          <Button disabled={!changed || setStatus.isPending} onClick={handleSave}>
            {setStatus.isPending ? <CircleNotch className="animate-spin" /> : <FloppyDisk weight="bold" />}
            Lưu trạng thái
          </Button>
        </div>
      </Card>

      <ConfirmDialog
        open={confirmHide}
        onOpenChange={setConfirmHide}
        tone="warning"
        title={`Ẩn danh mục “${category.name}”?`}
        description={
          <div className="space-y-2">
            <p>Khách hàng sẽ không còn thấy danh mục này ở cửa hàng.</p>
            {category.productCount > 0 && (
              <p>
                Ảnh hưởng tới{" "}
                <strong className="text-foreground">
                  {formatNumber(category.productCount)} sản phẩm
                </strong>{" "}
                trong danh mục. Bạn có thể hiển thị lại bất cứ lúc nào.
              </p>
            )}
          </div>
        }
        confirmLabel="Ẩn danh mục"
        onConfirm={save}
      />
    </div>
  );
}
