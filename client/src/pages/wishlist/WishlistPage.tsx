import { useEffect, useMemo } from "react";
import { ArrowLeft, Heart, ShoppingCart, Trash } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import AppBreadcrumb from "@/components/common/AppBreadcrumb";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { useWishlist } from "@/hooks/useWishlist";
import { useAppDispatch } from "@/redux/hooks";
import { syncWishlist } from "@/redux/thunks/wishlistThunks";
import { PATHS } from "@/routers/paths";

import WishlistRow from "./components/WishlistRow";

const COLUMN_COUNT = 6;

const BREADCRUMBS = [{ label: "Trang chủ", to: PATHS.home }, { label: "Yêu thích" }];

/** Trang danh sách yêu thích (/wishlist): bảng sản phẩm, xóa từng mục, thêm vào giỏ, xóa toàn bộ ở cuối bảng */
export default function WishlistPage() {
  const dispatch = useAppDispatch();
  const { items, remove, clear, addToCart, addAllToCart } = useWishlist();

  // Đã đăng nhập: lấy bản mới từ server để giá, tình trạng còn hàng luôn đúng (sản phẩm đã ẩn tự biến mất)
  useEffect(() => {
    void dispatch(syncWishlist());
  }, [dispatch]);

  // Sản phẩm mới thêm hiện lên đầu bảng
  const rows = useMemo(() => [...items].reverse(), [items]);

  return (
    <>
      <PageHeader
        title="Danh sách yêu thích"
        subtitle={items.length > 0 ? `${items.length} sản phẩm bạn đã lưu` : undefined}
      />
      <AppBreadcrumb items={BREADCRUMBS} />

      <div className="container py-8">
        {rows.length === 0 ? (
          <div className="flex flex-col items-center gap-3 border border-dashed border-border px-4 py-16 text-center">
            <Heart className="size-12 text-gray-400" aria-hidden="true" />
            <p className="text-lg font-semibold text-gray-800">Danh sách yêu thích đang trống</p>
            <p className="max-w-sm text-sm font-light text-gray-500">
              Bấm vào biểu tượng trái tim trên sản phẩm để lưu lại và xem sau.
            </p>
            <Button asChild className="mt-2 rounded-full px-6">
              <Link to={PATHS.shop}>Khám phá sản phẩm</Link>
            </Button>
          </div>
        ) : (
          <div className="border border-border bg-white">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50 hover:bg-gray-50">
                  <TableHead className="w-12 pr-0">
                    <span className="sr-only">Xóa</span>
                  </TableHead>
                  <TableHead>Sản phẩm</TableHead>
                  <TableHead>Giá</TableHead>
                  <TableHead className="hidden md:table-cell">Ngày thêm</TableHead>
                  <TableHead>Tình trạng</TableHead>
                  <TableHead className="text-right">
                    <span className="sr-only">Thao tác</span>
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {rows.map((item) => (
                  <WishlistRow key={item.id} item={item} onRemove={remove} onAddToCart={addToCart} />
                ))}
              </TableBody>

              <TableFooter>
                <TableRow>
                  <TableCell colSpan={COLUMN_COUNT}>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <Button asChild variant="outline" className="rounded-full">
                        <Link to={PATHS.shop}>
                          <ArrowLeft aria-hidden="true" />
                          Tiếp tục mua sắm
                        </Link>
                      </Button>

                      <div className="flex flex-wrap items-center gap-3">
                        <Button type="button" onClick={addAllToCart} className="rounded-full">
                          <ShoppingCart aria-hidden="true" />
                          Thêm tất cả vào giỏ
                        </Button>

                        <Button
                          type="button"
                          variant="outline"
                          onClick={clear}
                          className="rounded-full border-danger text-danger-hover hover:bg-danger-light hover:text-danger-hover"
                        >
                          <Trash aria-hidden="true" />
                          Xóa danh sách yêu thích
                        </Button>
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </div>
        )}
      </div>
    </>
  );
}
