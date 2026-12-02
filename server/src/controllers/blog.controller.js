import {
  createBlog,
  deleteBlog,
  getAdminBlogs,
  getBlogById,
  getFeaturedBlogs,
  getPublicBlogBySlug,
  getPublicBlogs,
  getPublicTags,
  setBlogFeatured,
  setBlogStatus,
  updateBlog,
} from "../services/blog.service.js";

// ------------------------------------------------------------ Client (public)

export const getPublicBlogsController = async (req, res, next) => {
  try {
    const { items, pagination } = await getPublicBlogs(req.validated.query);

    return res.status(200).json({ success: true, data: items, pagination });
  } catch (error) {
    next(error);
  }
};

export const getPublicTagsController = async (req, res, next) => {
  try {
    const tags = await getPublicTags();

    return res.status(200).json({ success: true, data: tags });
  } catch (error) {
    next(error);
  }
};

export const getFeaturedBlogsController = async (req, res, next) => {
  try {
    const blogs = await getFeaturedBlogs(req.validated.query.limit);

    return res.status(200).json({ success: true, data: blogs });
  } catch (error) {
    next(error);
  }
};

export const getPublicBlogBySlugController = async (req, res, next) => {
  try {
    const data = await getPublicBlogBySlug(req.params.slug);

    return res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

// ------------------------------------------------------------ Admin

export const getAdminBlogsController = async (req, res, next) => {
  try {
    const { items, pagination } = await getAdminBlogs(req.validated.query);

    return res.status(200).json({ success: true, data: items, pagination });
  } catch (error) {
    next(error);
  }
};

export const getBlogByIdController = async (req, res, next) => {
  try {
    const blog = await getBlogById(req.params.id);

    return res.status(200).json({ success: true, data: blog });
  } catch (error) {
    next(error);
  }
};

export const createBlogController = async (req, res, next) => {
  try {
    const blog = await createBlog(req.body, req.file, req.user._id);

    return res.status(201).json({
      success: true,
      message: "Tạo bài viết thành công!",
      data: blog,
    });
  } catch (error) {
    next(error);
  }
};

export const updateBlogController = async (req, res, next) => {
  try {
    const blog = await updateBlog(req.params.id, req.body ?? {}, req.file);

    return res.status(200).json({
      success: true,
      message: "Cập nhật bài viết thành công!",
      data: blog,
    });
  } catch (error) {
    next(error);
  }
};

export const updateBlogStatusController = async (req, res, next) => {
  try {
    const blog = await setBlogStatus(req.params.id, req.body.status);

    return res.status(200).json({
      success: true,
      message:
        blog.status === "published" ? "Đã xuất bản bài viết." : "Đã chuyển bài viết về bản nháp.",
      data: blog,
    });
  } catch (error) {
    next(error);
  }
};

export const updateBlogFeaturedController = async (req, res, next) => {
  try {
    const blog = await setBlogFeatured(req.params.id, req.body.isFeatured);

    return res.status(200).json({
      success: true,
      message: blog.isFeatured ? "Đã đánh dấu bài viết nổi bật." : "Đã bỏ nổi bật bài viết.",
      data: blog,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteBlogController = async (req, res, next) => {
  try {
    await deleteBlog(req.params.id);

    return res.status(200).json({ success: true, message: "Xóa bài viết thành công!" });
  } catch (error) {
    next(error);
  }
};
