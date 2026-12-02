import Cart, { MAX_CART_LINES, MAX_ITEM_QUANTITY } from "../models/cart.model.js";
import ProductVariant from "../models/productVariant.model.js";
import AppError from "../utils/error.util.js";
import { validateCoupon } from "./coupon.service.js";

/** Thông tin sản phẩm cần để vẽ giỏ và kiểm tra còn được bán hay không */
const VARIANT_POPULATE = {
  path: "product",
  select: "name slug images isActive",
  populate: [
    { path: "brand", select: "isActive" },
    { path: "category", select: "name isActive" },
  ],
};

const EMPTY_CART = {
  items: [],
  totalQuantity: 0,
  subtotal: 0,
  discount: 0,
  total: 0,
  coupon: null,
  notices: [],
};

/** Phân loại còn được bán: variant, sản phẩm, thương hiệu và danh mục đều đang bật */
const isSellable = (variant) => {
  const product = variant?.product;
  return Boolean(
    variant?.isActive &&
      product?.isActive &&
      product.brand?.isActive &&
      product.category?.isActive,
  );
};

/** So sánh id; chịu được cả ObjectId lẫn document đã populate */
const sameId = (a, b) => String(a?._id ?? a) === String(b?._id ?? b);

/** Số lượng tối đa mua được cho một phân loại */
const getLimit = (variant) => Math.min(variant.stock, MAX_ITEM_QUANTITY);

const findOrCreateCart = async (userId) => {
  const existing = await Cart.findOne({ user: userId });
  if (existing) return existing;

  try {
    return await Cart.create({ user: userId });
  } catch (error) {
    // Hai request đầu tiên chạy song song: người đến sau gặp unique index -> lấy giỏ vừa được tạo
    if (error?.code === 11000) return Cart.findOne({ user: userId });
    throw error;
  }
};

/**
 * Chạy `mutate(cart)` rồi lưu + trả giỏ đã chuẩn hóa. Hai thao tác cùng sửa mảng items
 * (bấm nhanh, nhiều tab) có thể đụng VersionError -> đọc lại giỏ và làm lại tối đa 3 lần.
 * Trả về { cart, result } với result là giá trị `mutate` trả ra.
 */
const mutateCart = async (userId, mutate) => {
  for (let attempt = 1; ; attempt += 1) {
    const cart = await findOrCreateCart(userId);
    let result;

    try {
      result = await mutate(cart);
      await cart.save();
    } catch (error) {
      if (error.name !== "VersionError" || attempt >= 3) throw error;
      continue;
    }

    // Nằm ngoài vòng thử lại: thao tác đã lưu xong, không được làm lại lần nữa
    return { cart: await buildCart(cart), result };
  }
};

/**
 * Biến giỏ trong DB thành dữ liệu trả về client, đồng thời "dọn" giỏ theo trạng thái hiện tại:
 *  - sản phẩm bị ẩn/xóa      -> gỡ khỏi giỏ
 *  - số lượng vượt tồn kho    -> hạ xuống bằng tồn kho
 *  - hết hàng                 -> giữ lại nhưng không tính tiền
 *  - mã giảm giá hết hiệu lực -> gỡ mã
 * Mọi thay đổi tự động đều được báo qua `notices` để client hiển thị cho người mua.
 */
const buildCart = async (cart) => {
  await cart.populate({ path: "items.variant", populate: VARIANT_POPULATE });

  const notices = [];
  let changed = false;
  const lines = [];

  for (const item of cart.items) {
    const variant = item.variant;

    if (!isSellable(variant)) {
      const name = variant?.product?.name;
      notices.push(
        `${name ? `"${name}"` : "Một sản phẩm"} không còn được bán nên đã được gỡ khỏi giỏ hàng.`,
      );
      changed = true;
      continue;
    }

    let quantity = item.quantity;
    if (variant.stock > 0 && quantity > variant.stock) {
      quantity = variant.stock;
      notices.push(
        `"${variant.product.name}" chỉ còn ${variant.stock} sản phẩm, số lượng đã được điều chỉnh.`,
      );
      changed = true;
    }

    lines.push({ variant, quantity });
  }

  if (changed) {
    cart.items = lines.map(({ variant, quantity }) => ({ variant: variant._id, quantity }));
  }

  const items = lines.map(({ variant, quantity }) => {
    const { product } = variant;
    const outOfStock = variant.stock <= 0;

    return {
      variantId: String(variant._id),
      productId: String(product._id),
      name: product.name,
      slug: product.slug,
      category: product.category.name,
      image: variant.image ?? product.images?.[0] ?? null,
      attributes: variant.attributes ?? {},
      sku: variant.sku,
      price: variant.price,
      salePrice: variant.salePrice,
      discountPercent: variant.discountPercent,
      quantity,
      stock: variant.stock,
      maxQuantity: getLimit(variant),
      outOfStock,
      // Hết hàng thì không tính tiền (người mua phải xóa hoặc chờ có hàng lại)
      lineTotal: outOfStock ? 0 : variant.salePrice * quantity,
    };
  });

  const payable = items.filter((item) => !item.outOfStock);
  const subtotal = payable.reduce((sum, item) => sum + item.lineTotal, 0);
  const totalQuantity = payable.reduce((sum, item) => sum + item.quantity, 0);

  let coupon = null;
  let discount = 0;

  if (cart.couponCode && items.length === 0) {
    cart.couponCode = null; // giỏ trống thì không còn gì để giảm
    changed = true;
  } else if (cart.couponCode) {
    try {
      const result = await validateCoupon(cart.couponCode, subtotal, cart.user);
      discount = result.discount;
      coupon = {
        code: result.coupon.code,
        description: result.coupon.description,
        discountValue: result.coupon.discountValue,
        maxDiscount: result.coupon.maxDiscount,
        discount,
      };
    } catch (error) {
      if (!(error instanceof AppError)) throw error;
      notices.push(`Mã ${cart.couponCode} đã được gỡ khỏi giỏ hàng. ${error.message}`);
      cart.couponCode = null;
      changed = true;
    }
  }

  if (changed) {
    try {
      await cart.save();
    } catch (error) {
      // Giỏ vừa bị request khác sửa: bỏ qua, lần đọc sau sẽ dọn lại
      if (error.name !== "VersionError") throw error;
    }
  }

  return {
    items,
    totalQuantity,
    subtotal,
    discount,
    total: subtotal - discount,
    coupon,
    notices,
  };
};

/**
 * Tìm phân loại để thêm vào giỏ, theo variantId hoặc theo productId.
 * Theo productId chỉ dùng được khi sản phẩm có đúng 1 phân loại đang bán
 * (thẻ sản phẩm / wishlist không biết người mua muốn bản nào).
 */
const findPurchasableVariant = async ({ variantId, productId }) => {
  const notFound = () => new AppError(404, "Không tìm thấy sản phẩm hoặc sản phẩm đã ngừng bán.");

  const variants = variantId
    ? await ProductVariant.find({ _id: variantId, isActive: true }).populate(VARIANT_POPULATE)
    : await ProductVariant.find({ product: productId, isActive: true })
        .sort({ createdAt: 1, _id: 1 })
        .limit(2)
        .populate(VARIANT_POPULATE);

  const variant = variants[0];
  if (!variant || !isSellable(variant)) throw notFound();

  if (variants.length > 1) {
    throw new AppError(409, "Sản phẩm này có nhiều phân loại, vui lòng chọn phân loại.", {
      code: "VARIANT_REQUIRED",
    });
  }

  return variant;
};

const assertQuantityAllowed = (variant, nextQuantity, currentQuantity = 0) => {
  if (variant.stock <= 0) throw new AppError(400, "Sản phẩm này đã hết hàng.");

  if (nextQuantity > getLimit(variant)) {
    const reason =
      variant.stock < MAX_ITEM_QUANTITY
        ? `Kho chỉ còn ${variant.stock} sản phẩm`
        : `Mỗi sản phẩm được mua tối đa ${MAX_ITEM_QUANTITY} cái`;
    const inCart = currentQuantity > 0 ? ` (bạn đã có ${currentQuantity} trong giỏ hàng)` : "";
    throw new AppError(400, `${reason}${inCart}.`);
  }
};

/** Cộng `quantity` vào dòng của phân loại (tạo dòng mới nếu chưa có). Không lưu. */
const addVariantToCart = (cart, variant, quantity) => {
  const line = cart.items.find((item) => sameId(item.variant, variant._id));
  const current = line?.quantity ?? 0;

  assertQuantityAllowed(variant, current + quantity, current);

  if (line) {
    line.quantity = current + quantity;
    return;
  }

  if (cart.items.length >= MAX_CART_LINES) {
    throw new AppError(400, `Giỏ hàng chỉ chứa tối đa ${MAX_CART_LINES} sản phẩm khác nhau.`);
  }
  cart.items.push({ variant: variant._id, quantity });
};

/* =========================================================
   API của service (controller gọi)
   ========================================================= */

export const getCart = async (userId) => {
  // Chỉ đọc: chưa có giỏ thì trả giỏ rỗng chứ không tạo document
  const cart = await Cart.findOne({ user: userId });
  return cart ? buildCart(cart) : EMPTY_CART;
};

/** data: { variantId | productId, quantity } */
export const addCartItem = async (userId, { quantity, ...target }) => {
  const variant = await findPurchasableVariant(target);
  const { cart } = await mutateCart(userId, (doc) => addVariantToCart(doc, variant, quantity));
  return cart;
};

/**
 * Thêm nhiều sản phẩm một lần (thêm tất cả từ wishlist, hoàn tác xóa giỏ).
 * Mục nào không thêm được thì bỏ qua và báo lý do, các mục còn lại vẫn được thêm.
 * Trả về { cart, added, skipped: [{ name, message }] }.
 */
export const addCartItems = async (userId, entries) => {
  const resolved = [];
  const skipped = [];

  for (const { quantity, ...target } of entries) {
    try {
      resolved.push({ variant: await findPurchasableVariant(target), quantity });
    } catch (error) {
      if (!(error instanceof AppError)) throw error;
      skipped.push({ name: null, message: error.message });
    }
  }

  const { cart, result } = await mutateCart(userId, (doc) => {
    const outcome = { added: 0, skipped: [] }; // tạo lại mỗi lần thử (phòng VersionError)

    for (const { variant, quantity } of resolved) {
      try {
        addVariantToCart(doc, variant, quantity);
        outcome.added += 1;
      } catch (error) {
        if (!(error instanceof AppError)) throw error;
        outcome.skipped.push({ name: variant.product.name, message: error.message });
      }
    }

    return outcome;
  });

  return { cart, added: result.added, skipped: [...skipped, ...result.skipped] };
};

export const updateCartItemQuantity = async (userId, variantId, quantity) => {
  const { cart } = await mutateCart(userId, async (doc) => {
    const line = doc.items.find((item) => sameId(item.variant, variantId));
    if (!line) throw new AppError(404, "Sản phẩm không có trong giỏ hàng.");

    const variant = await findPurchasableVariant({ variantId });
    assertQuantityAllowed(variant, quantity);
    line.quantity = quantity;
  });

  return cart;
};

/** Xóa không có trong giỏ cũng coi là thành công (bấm đúp không báo lỗi) */
export const removeCartItem = async (userId, variantId) => {
  const { cart } = await mutateCart(userId, (doc) => {
    doc.items = doc.items.filter((item) => !sameId(item.variant, variantId));
  });

  return cart;
};

export const clearCart = async (userId) => {
  const { cart } = await mutateCart(userId, (doc) => {
    doc.items = [];
    doc.couponCode = null;
  });

  return cart;
};

export const applyCoupon = async (userId, code) => {
  const { cart } = await mutateCart(userId, async (doc) => {
    // Kiểm tra theo giá trị hàng thực tế (đã loại sản phẩm hết hàng / ngừng bán)
    const current = await buildCart(doc);
    if (current.items.length === 0) throw new AppError(400, "Giỏ hàng đang trống.");

    const { coupon } = await validateCoupon(code, current.subtotal, userId);
    doc.couponCode = coupon.code;
  });

  return cart;
};

export const removeCoupon = async (userId) => {
  const { cart } = await mutateCart(userId, (doc) => {
    doc.couponCode = null;
  });

  return cart;
};
