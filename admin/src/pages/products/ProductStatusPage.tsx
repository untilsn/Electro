import { useState } from "react";
import { CheckCircle, CircleNotch, FloppyDisk, Trash, XCircle } from "@phosphor-icons/react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import ConfirmDialog from "@/components/common/ConfirmDialog";
import SwitchField from "@/components/common/SwitchField";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { useDeleteProduct, useSetProductStatus } from "@/hooks/useProducts";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import { PATHS } from "@/routers/paths";
import { getErrorMessage } from "@/utils/error";

import { useProductContext } from "./productContext";

export default function ProductStatusPage() {
  const { product } = useProductContext();
  const navigate = useNavigate();
  const setStatus = useSetProductStatus();
  const remove = useDeleteProduct();

  const [isActive, setIsActive] = useState(product.isActive);
  const [isHot, setIsHot] = useState(product.isHot);
  const [hideConfirm, setHideConfirm] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  const dirty = isActive !== product.isActive || isHot !== product.isHot;
  const [leaving, setLeaving] = useState(false);
  const { dialog, allowLeave } = useUnsavedChangesGuard(dirty && !leaving);

  const save = async () => {
    try {
      await setStatus.mutateAsync({ id: product.id, isActive, isHot });
      toast.success("Đã cập nhật trạng thái sản phẩm");
    } catch (error) {
      toast.error(getErrorMessage(error));
      throw error;
    }
  };

  const handleSave = () => {
    // Ẩn sản phẩm đang hiển thị cần xác nhận
    if (product.isActive && !isActive) setHideConfirm(true);
    else void save().catch(() => undefined);
  };

  const checks = [
    { ok: product.isActive, label: "Đang bật hiển thị" },
    { ok: product.minPrice !== null, label: "Có ít nhất 1 phân loại đang bán" },
    { ok: product.totalStock > 0, label: "Còn hàng" },
  ];

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[1fr_22rem]">
      <div className="space-y-6">
        <Card>
          <CardHeader className="mb-4">
            <CardTitle>Hiển thị &amp; nổi bật</CardTitle>
          </CardHeader>
          <div className="space-y-5">
            <SwitchField
              title="Hiển thị trên cửa hàng"
              description="Tắt để ẩn sản phẩm khỏi cửa hàng mà vẫn giữ nguyên dữ liệu."
              checked={isActive}
              onCheckedChange={setIsActive}
            />
            <div className="h-px bg-border" />
            <SwitchField
              title="Sản phẩm nổi bật"
              description="Sản phẩm nổi bật được ưu tiên hiển thị ở các khu vực đề xuất."
              checked={isHot}
              onCheckedChange={setIsHot}
            />
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <Button
              variant="outline"
              disabled={!dirty}
              onClick={() => {
                setIsActive(product.isActive);
                setIsHot(product.isHot);
              }}
            >
              Hoàn tác
            </Button>
            <Button disabled={!dirty || setStatus.isPending} onClick={handleSave}>
              {setStatus.isPending ? <CircleNotch className="animate-spin" /> : <FloppyDisk />}
              Lưu trạng thái
            </Button>
          </div>
        </Card>

        <Card className="border-danger/40">
          <CardHeader className="mb-3">
            <CardTitle className="text-danger">Vùng nguy hiểm</CardTitle>
          </CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="max-w-lg text-sm text-muted-foreground">
              Xóa sản phẩm sẽ xóa vĩnh viễn toàn bộ phân loại, đánh giá và mục yêu thích liên quan.
              Nếu chỉ muốn ngừng bán, hãy tắt hiển thị ở trên.
            </p>
            <Button variant="destructive" onClick={() => setDeleteConfirm(true)}>
              <Trash /> Xóa sản phẩm
            </Button>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader className="mb-4">
          <CardTitle>Điều kiện để được bán</CardTitle>
        </CardHeader>
        <ul className="space-y-3 text-sm">
          {checks.map((check) => (
            <li key={check.label} className="flex items-center gap-3">
              {check.ok ? (
                <CheckCircle weight="fill" className="size-5 text-success" />
              ) : (
                <XCircle weight="fill" className="size-5 text-danger" />
              )}
              {check.label}
            </li>
          ))}
        </ul>
      </Card>

      {dialog}

      <ConfirmDialog
        open={hideConfirm}
        onOpenChange={setHideConfirm}
        tone="warning"
        title="Ẩn sản phẩm khỏi cửa hàng?"
        description={
          <>
            <b className="text-foreground">{product.name}</b> sẽ không còn xuất hiện cho khách hàng
            cho tới khi bạn bật hiển thị lại.
          </>
        }
        confirmLabel="Ẩn sản phẩm"
        onConfirm={save}
      />

      <ConfirmDialog
        open={deleteConfirm}
        onOpenChange={setDeleteConfirm}
        tone="danger"
        title="Xóa sản phẩm này?"
        description={
          <>
            <b className="text-foreground">{product.name}</b> cùng {product.variants.length} phân
            loại sẽ bị xóa vĩnh viễn. Không thể hoàn tác.
          </>
        }
        confirmLabel="Xóa vĩnh viễn"
        requireText="XÓA"
        onConfirm={async () => {
          try {
            await remove.mutateAsync(product.id);
            toast.success("Đã xóa sản phẩm");
            setLeaving(true);
            allowLeave();
            navigate(PATHS.products, { replace: true });
          } catch (error) {
            toast.error(getErrorMessage(error));
            throw error;
          }
        }}
      />
    </div>
  );
}
