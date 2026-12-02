import Blog from "../models/blog.model.js";
import AppError from "../utils/error.util.js";
import { deleteImage, uploadImageBuffer } from "../utils/cloudinary.util.js";
import { escapeRegex, rethrowDuplicate } from "../utils/mongo.util.js";
import { sanitizeContent } from "../utils/sanitize.util.js";
import { generateSlug } from "../utils/slug.util.js";

// Ảnh nằm ở <CLOUDINARY_BASE_FOLDER>/blogs (CLOUDINARY_BASE_FOLDER=electro => electro/blogs)
const BLOG_SUB_PATH = "blogs";
const THUMBNAIL_SIZE = { width: 1200, height: 800 }; // tỉ lệ 3:2 cho mọi thumbnail

// Trùng với route cố định của /api/blogs nên không được dùng làm slug
const RESERVED_SLUGS = ["tags", "featured"];

const AUTHOR_FIELDS = "name avatar";
// Danh sách không cần nội dung đầy đủ và không lộ public_id của Cloudinary
const LIST_EXCLUDE = "-content -thumbnailPublicId";
const DETAIL_EXCLUDE = "-thumbnailPublicId";

const DUPLICATE_MESSAGE = "Slug bài viết đã tồn tại.";

const publicFilter = () => ({
  status: "published",
  publishedAt: { $lte: new Date() },
});

const findByIdOrThrow = async (id) => {
  const blog = await Blog.findById(id);
  if (!blog) throw new AppError(404, "Không tìm thấy bài viết.");
  return blog;
};

// ---------------------------------------------------------------- Slug

const isSlugTaken = (slug, excludeId) =>
  Blog.exists({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) });

/**
 * Admin gửi slug -> dùng đúng slug đó (trùng thì báo lỗi).
 * Không gửi -> sinh từ tiêu đề, trùng thì thêm hậu tố -2, -3...
 */
const resolveSlug = async ({ slug, title }, excludeId = null) => {
  if (slug) {
    if (RESERVED_SLUGS.includes(slug)) throw new AppError(400, "Slug này được hệ thống sử dụng.");
    if (await isSlugTaken(slug, excludeId)) throw new AppError(409, "Slug đã được sử dụng.");
    return slug;
  }

  const base = generateSlug(title);
  if (!base) throw new AppError(400, "Không thể tạo slug từ tiêu đề này.");

  let candidate = RESERVED_SLUGS.includes(base) ? `${base}-bai-viet` : base;
  for (let i = 2; await isSlugTaken(candidate, excludeId); i++) {
    candidate = `${base}-${i}`;
  }
  return candidate;
};

// ---------------------------------------------------------------- Cloudinary

const uploadThumbnail = async (file, slug) => {
  try {
    return await uploadImageBuffer(file.buffer, `${BLOG_SUB_PATH}/${slug}-${Date.now()}`, {
      transformation: [{ ...THUMBNAIL_SIZE, crop: "fill", gravity: "auto" }],
    });
  } catch (error) {
    console.error("Upload thumbnail blog lên Cloudinary thất bại:", error);
    throw new AppError(502, "Không thể tải ảnh lên, vui lòng thử lại sau.");
  }
};

/** Xóa ảnh không chặn phản hồi: lỗi chỉ để lại 1 ảnh rác trên Cloudinary. */
const removeImageQuietly = (publicId) => {
  if (!publicId) return;
  deleteImage(publicId).catch((error) =>
    console.error("Xóa thumbnail blog trên Cloudinary thất bại:", error),
  );
};

/** draft -> publishedAt = null; published -> giữ/đặt thời điểm xuất bản. */
const resolvePublishedAt = (status, requested, current) =>
  status === "published" ? (requested ?? current ?? new Date()) : null;

// ---------------------------------------------------------------- Client (public)

export const getPublicBlogs = async ({ page, limit, search, tag }) => {
  const filter = publicFilter();
  if (tag) filter.tags = tag;
  if (search) {
    const regex = { $regex: escapeRegex(search), $options: "i" };
    filter.$or = [{ title: regex }, { excerpt: regex }];
  }

  const [items, total] = await Promise.all([
    Blog.find(filter)
      .select(LIST_EXCLUDE)
      .populate("author", AUTHOR_FIELDS)
      .sort({ publishedAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Blog.countDocuments(filter),
  ]);

  return {
    items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

/** Tags đang dùng ở các bài đã xuất bản kèm số bài, nhiều bài nhất lên đầu. */
export const getPublicTags = async () => {
  const rows = await Blog.aggregate([
    { $match: publicFilter() },
    { $unwind: "$tags" },
    { $group: { _id: "$tags", count: { $sum: 1 } } },
    { $sort: { count: -1, _id: 1 } },
    { $limit: 20 },
  ]);
  return rows.map((row) => ({ tag: row._id, count: row.count }));
};

export const getFeaturedBlogs = async (limit) =>
  Blog.find({ ...publicFilter(), isFeatured: true })
    .select(LIST_EXCLUDE)
    .populate("author", AUTHOR_FIELDS)
    .sort({ publishedAt: -1, _id: -1 })
    .limit(limit);

const RELATED_LIMIT = 3;

/** Chi tiết theo slug + bài trước/sau + bài liên quan (cùng tag, thiếu thì bù bằng bài mới nhất). */
export const getPublicBlogBySlug = async (slug) => {
  const blog = await Blog.findOne({ slug, ...publicFilter() })
    .select(DETAIL_EXCLUDE)
    .populate("author", AUTHOR_FIELDS);
  if (!blog) throw new AppError(404, "Không tìm thấy bài viết.");

  const base = publicFilter();
  const neighbor = (condition, direction) =>
    Blog.findOne({ ...base, publishedAt: { ...base.publishedAt, ...condition } })
      .select("title slug")
      .sort({ publishedAt: direction });

  const relatedQuery = (extra) =>
    Blog.find({ ...base, _id: { $ne: blog._id }, ...extra })
      .select(LIST_EXCLUDE)
      .populate("author", AUTHOR_FIELDS)
      .sort({ publishedAt: -1, _id: -1 })
      .limit(RELATED_LIMIT);

  const [prev, next, sameTag] = await Promise.all([
    neighbor({ $lt: blog.publishedAt }, -1), // bài cũ hơn
    neighbor({ $gt: blog.publishedAt }, 1), // bài mới hơn
    blog.tags.length ? relatedQuery({ tags: { $in: blog.tags } }) : [],
  ]);

  let related = sameTag;
  if (related.length < RELATED_LIMIT) {
    const picked = [blog._id, ...related.map((item) => item._id)];
    const filler = await relatedQuery({ _id: { $nin: picked } }).limit(
      RELATED_LIMIT - related.length,
    );
    related = [...related, ...filler];
  }

  return { blog, prev, next, related };
};

// ---------------------------------------------------------------- Admin

export const getAdminBlogs = async (query) => {
  const { page, limit, search, status, isFeatured, sortBy, sortOrder } = query;

  const filter = {};
  if (status) filter.status = status;
  if (typeof isFeatured === "boolean") filter.isFeatured = isFeatured;
  if (search) filter.title = { $regex: escapeRegex(search), $options: "i" };

  const [items, total] = await Promise.all([
    Blog.find(filter)
      .select("-content")
      .populate("author", AUTHOR_FIELDS)
      .sort({ [sortBy]: sortOrder === "desc" ? -1 : 1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Blog.countDocuments(filter),
  ]);

  return {
    items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

export const getBlogById = async (id) => {
  const blog = await Blog.findById(id).populate("author", AUTHOR_FIELDS);
  if (!blog) throw new AppError(404, "Không tìm thấy bài viết.");
  return blog;
};

export const createBlog = async (data, file, authorId) => {
  const slug = await resolveSlug(data);
  const uploaded = await uploadThumbnail(file, slug);
  const status = data.status ?? "draft";

  try {
    const blog = await Blog.create({
      title: data.title,
      slug,
      excerpt: data.excerpt,
      content: sanitizeContent(data.content),
      tags: data.tags ?? [],
      isFeatured: data.isFeatured ?? false,
      status,
      publishedAt: resolvePublishedAt(status, data.publishedAt),
      thumbnail: uploaded.secure_url,
      thumbnailPublicId: uploaded.public_id,
      author: authorId,
    });
    return await blog.populate("author", AUTHOR_FIELDS);
  } catch (error) {
    // Lưu DB lỗi -> dọn ảnh vừa upload để không để rác trên Cloudinary
    await deleteImage(uploaded.public_id).catch(() => {});
    rethrowDuplicate(error, DUPLICATE_MESSAGE);
  }
};

export const updateBlog = async (id, data, file) => {
  const blog = await findByIdOrThrow(id);

  // Slug nằm trong URL nên KHÔNG tự đổi khi đổi tiêu đề; chỉ đổi khi admin gửi slug mới.
  if (data.slug !== undefined && data.slug !== blog.slug) {
    blog.slug = await resolveSlug({ slug: data.slug }, blog._id);
  }

  if (data.title !== undefined) blog.title = data.title;
  if (data.excerpt !== undefined) blog.excerpt = data.excerpt;
  if (data.content !== undefined) blog.content = sanitizeContent(data.content);
  if (data.tags !== undefined) blog.tags = data.tags;
  if (data.isFeatured !== undefined) blog.isFeatured = data.isFeatured;

  const status = data.status ?? blog.status;
  blog.status = status;
  blog.publishedAt = resolvePublishedAt(status, data.publishedAt, blog.publishedAt);

  const oldPublicId = blog.thumbnailPublicId;
  let uploaded = null;
  if (file) {
    uploaded = await uploadThumbnail(file, blog.slug);
    blog.thumbnail = uploaded.secure_url;
    blog.thumbnailPublicId = uploaded.public_id;
  }

  try {
    await blog.save();
  } catch (error) {
    if (uploaded) await deleteImage(uploaded.public_id).catch(() => {});
    rethrowDuplicate(error, DUPLICATE_MESSAGE);
  }

  if (uploaded) removeImageQuietly(oldPublicId);
  return blog.populate("author", AUTHOR_FIELDS);
};

export const setBlogStatus = async (id, status) =>
  updateBlog(id, { status });

export const setBlogFeatured = async (id, isFeatured) =>
  updateBlog(id, { isFeatured });

export const deleteBlog = async (id) => {
  const blog = await findByIdOrThrow(id);
  const publicId = blog.thumbnailPublicId;

  await blog.deleteOne();
  removeImageQuietly(publicId);
};
