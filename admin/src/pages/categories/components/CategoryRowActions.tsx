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
import type { Category } from "@/types/category";

interface CategoryRowActionsProps {
  category: Category;
  onDelete: (category: Category) => void;
}

export default function CategoryRowActions({ category, onDelete }: CategoryRowActionsProps) {
  return (
    <div className="flex items-center justify-end gap-1">
      <Tooltip content="Sửa thông tin" side="top">
        <Link
          to={PATHS.categoryEdit(category.id)}
          aria-label={`Sửa danh mục ${category.name}`}
          className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
        >
          <PencilSimple className="size-4.5" />
        </Link>
      </Tooltip>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Thêm thao tác cho ${category.name}`}
          >
            <DotsThreeVertical className="size-5" weight="bold" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent className="min-w-52">
          <DropdownMenuItem asChild>
            <Link to={PATHS.categoryDetail(category.id)}>
              <Eye /> Xem chi tiết
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link to={PATHS.categoryEdit(category.id)}>
              <PencilSimple /> Sửa thông tin
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link to={PATHS.categoryStatus(category.id)}>
              <Power /> Đổi trạng thái
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem danger onSelect={() => onDelete(category)}>
            <Trash /> Xóa danh mục
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
