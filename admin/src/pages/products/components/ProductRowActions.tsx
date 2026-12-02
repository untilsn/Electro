import {
  DotsThreeVertical,
  Eye,
  PencilSimpleLine,
  Stack,
  ToggleRight,
  Trash,
} from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip } from "@/components/ui/tooltip";
import { PATHS } from "@/routers/paths";
import type { Product } from "@/types/product";

interface ProductRowActionsProps {
  product: Product;
  onDelete: (product: Product) => void;
}

export default function ProductRowActions({ product, onDelete }: ProductRowActionsProps) {
  return (
    <div className="flex items-center justify-end gap-1">
      <Tooltip content="Xem chi tiết" side="top">
        <Link
          to={PATHS.productDetail(product.id)}
          aria-label={`Xem ${product.name}`}
          className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
        >
          <Eye className="size-4.5" />
        </Link>
      </Tooltip>

      <Tooltip content="Sửa thông tin" side="top">
        <Link
          to={PATHS.productEdit(product.id)}
          aria-label={`Sửa ${product.name}`}
          className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
        >
          <PencilSimpleLine className="size-4.5" />
        </Link>
      </Tooltip>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Thêm thao tác cho ${product.name}`}
          >
            <DotsThreeVertical className="size-5" weight="bold" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent className="min-w-52">
          <DropdownMenuItem asChild>
            <Link to={PATHS.productVariants(product.id)}>
              <Stack /> Phân loại &amp; giá
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link to={PATHS.productStatus(product.id)}>
              <ToggleRight /> Đổi trạng thái
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem danger onSelect={() => onDelete(product)}>
            <Trash /> Xóa sản phẩm
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
