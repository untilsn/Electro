import { DotsThreeVertical, Eye, PencilSimple, Power, Trash } from "@phosphor-icons/react";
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
import type { Brand } from "@/types/brand";

interface BrandRowActionsProps {
  brand: Brand;
  onDelete: (brand: Brand) => void;
}

export default function BrandRowActions({ brand, onDelete }: BrandRowActionsProps) {
  return (
    <div className="flex items-center justify-end gap-1">
      <Tooltip content="Sửa thông tin" side="top">
        <Link
          to={PATHS.brandEdit(brand.id)}
          aria-label={`Sửa thương hiệu ${brand.name}`}
          className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
        >
          <PencilSimple className="size-4.5" />
        </Link>
      </Tooltip>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label={`Thêm thao tác cho ${brand.name}`}>
            <DotsThreeVertical className="size-5" weight="bold" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent className="min-w-52">
          <DropdownMenuItem asChild>
            <Link to={PATHS.brandDetail(brand.id)}>
              <Eye /> Xem chi tiết
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link to={PATHS.brandEdit(brand.id)}>
              <PencilSimple /> Sửa thông tin
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link to={PATHS.brandStatus(brand.id)}>
              <Power /> Đổi trạng thái
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem danger onSelect={() => onDelete(brand)}>
            <Trash /> Xóa thương hiệu
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
