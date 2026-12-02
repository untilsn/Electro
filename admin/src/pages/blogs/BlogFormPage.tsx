import { useMemo, useState } from "react";
import { yupResolver } from "@hookform/resolvers/yup";
import { CircleNotch, FloppyDisk } from "@phosphor-icons/react";
import { format } from "date-fns";
import { Controller, useForm, useWatch } from "react-hook-form";
import toast from "react-hot-toast";
import { Link, useNavigate, useParams } from "react-router-dom";

import BackLink from "@/components/common/BackLink";
import { ErrorState } from "@/components/common/EmptyState";
import Field from "@/components/common/Field";
import ImageUploader, { type PickedImage } from "@/components/common/ImageUploader";
import RichTextEditor from "@/components/common/rich-text/RichTextEditor";
import StickyActionBar from "@/components/common/StickyActionBar";
import SwitchField from "@/components/common/SwitchField";
import TagInput from "@/components/common/TagInput";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  BLOG_STATE_META,
  BLOG_STATUS_OPTIONS,
  getBlogState,
  MAX_BLOG_TAG_LENGTH,
  MAX_BLOG_TAGS,
} from "@/constants/blogConstant";
import { useBlog, useCreateBlog, useUpdateBlog } from "@/hooks/useBlogs";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import { PATHS } from "@/routers/paths";
import type { Blog, BlogPayload, BlogStatus } from "@/types/blog";
import { getErrorMessage } from "@/utils/error";
import { applyServerErrors } from "@/utils/formErrors";
import { toSlug } from "@/utils/slug";
import { blogFormSchema, type BlogFormValues } from "@/validator/blogValidator";

const INPUT_DATETIME = "yyyy-MM-dd'T'HH:mm";
const SLUG_PREVIEW_MAX = 200;

const EMPTY_VALUES: BlogFormValues = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  tags: [],
  status: "draft",
  isFeatured: false,
  publishedAt: "",
};

const toLocalInput = (iso: string | null) => (iso ? format(new Date(iso), INPUT_DATETIME) : "");

const blogToFormValues = (blog: Blog): BlogFormValues => ({
  title: blog.title,
  slug: blog.slug,
  excerpt: blog.excerpt,
  content: blog.content ?? "",
  tags: blog.tags,
  status: blog.status,
  isFeatured: blog.isFeatured,
  publishedAt: toLocalInput(blog.publishedAt),
});

const formValuesToPayload = (values: BlogFormValues, thumbnail?: File): BlogPayload => ({
  title: values.title,
  slug: values.slug,
  excerpt: values.excerpt,
  content: values.content,
  tags: values.tags,
  status: values.status,
  isFeatured: values.isFeatured,
  // Bản nháp không có thời điểm xuất bản; để trống khi xuất bản = server tự đặt (ngay bây giờ / giữ giờ cũ)
  publishedAt:
    values.status === "published" && values.publishedAt
      ? new Date(values.publishedAt).toISOString()
      : null,
  thumbnail,
});

/** /blogs/create và /blogs/:id/edit – một form dùng chung (full page, không modal) */
export default function BlogFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const { data: blog, isPending, error, refetch } = useBlog(id);
  const createMutation = useCreateBlog();
  const updateMutation = useUpdateBlog(id ?? "");
  const [saving, setSaving] = useState(false);

  const [picked, setPicked] = useState<PickedImage | null>(null);
  const [thumbnailError, setThumbnailError] = useState<string>();

  // Sửa: form tự điền khi bài tải xong; chỉ giữ lại các ô người dùng đã sửa nếu dữ liệu tải lại
  const values = useMemo(() => (blog ? blogToFormValues(blog) : undefined), [blog]);

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isDirty },
  } = useForm<BlogFormValues>({
    resolver: yupResolver(blogFormSchema),
    defaultValues: EMPTY_VALUES,
    values,
    resetOptions: { keepDirtyValues: true },
  });

  const dirty = isDirty || picked !== null;
  const { dialog, allowLeave } = useUnsavedChangesGuard(dirty && !saving);

  const title = useWatch({ control, name: "title" });
  const slug = useWatch({ control, name: "slug" });
  const status = useWatch({ control, name: "status" });
  const excerptLength = useWatch({ control, name: "excerpt" })?.length ?? 0;
  const publishedAt = useWatch({ control, name: "publishedAt" });
  const slugPreview = slug || toSlug(title ?? "", SLUG_PREVIEW_MAX);

  const isScheduled =
    status === "published" && Boolean(publishedAt) && new Date(publishedAt) > new Date();

  const onSubmit = async (formValues: BlogFormValues) => {
    // Tạo mới bắt buộc có ảnh đại diện (server cũng kiểm tra); sửa thì không chọn ảnh = giữ ảnh cũ
    if (!isEdit && !picked) {
      setThumbnailError("Vui lòng chọn ảnh đại diện cho bài viết.");
      toast.error("Vui lòng chọn ảnh đại diện cho bài viết");
      return;
    }

    setSaving(true);
    const payload = formValuesToPayload(formValues, picked?.file);

    try {
      if (isEdit) await updateMutation.mutateAsync(payload);
      else await createMutation.mutateAsync(payload);

      toast.success(isEdit ? "Đã cập nhật bài viết" : "Đã tạo bài viết mới");
      allowLeave();
      navigate(PATHS.blogs, { replace: true });
    } catch (err) {
      setSaving(false);
      if (applyServerErrors(err, setError).applied) {
        toast.error("Vui lòng kiểm tra lại các trường báo lỗi");
        return;
      }
      const message = getErrorMessage(err);
      // 409 / 400 liên quan slug: gắn lỗi vào đúng ô
      if (message.startsWith("Slug")) setError("slug", { type: "server", message });
      toast.error(message);
    }
  };

  if (isEdit && (isPending || !blog)) {
    return (
      <div className="space-y-5">
        <BackLink to={PATHS.blogs}>Bài viết</BackLink>
        {isPending ? (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]" aria-busy="true">
            <Skeleton className="h-96 rounded-3xl" />
            <Skeleton className="h-96 rounded-3xl" />
          </div>
        ) : (
          <Card className="p-0">
            <ErrorState
              title="Không tải được bài viết"
              error={error}
              onRetry={() => void refetch()}
              extra={
                <Link to={PATHS.blogs} className={buttonVariants({ variant: "ghost" })}>
                  Về danh sách
                </Link>
              }
            />
          </Card>
        )}
      </div>
    );
  }

  const state = blog ? BLOG_STATE_META[getBlogState(blog)] : null;

  return (
    <div className="space-y-5">
      {dialog}

      <BackLink to={PATHS.blogs}>Bài viết</BackLink>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Nội dung bài viết</CardTitle>
                {state && <Badge variant={state.tone}>{state.label}</Badge>}
              </CardHeader>

              <div className="grid gap-5">
                <Field label="Tiêu đề" htmlFor="blog-title" required error={errors.title?.message}>
                  <Input
                    id="blog-title"
                    autoFocus={!isEdit}
                    placeholder="Ví dụ: iPhone 17 ra mắt: những điều cần biết"
                    autoComplete="off"
                    aria-invalid={errors.title ? true : undefined}
                    {...register("title")}
                  />
                </Field>

                <Field
                  label="Đường dẫn (slug)"
                  htmlFor="blog-slug"
                  error={errors.slug?.message}
                  hint={
                    isEdit ? (
                      "Đổi slug sẽ đổi đường dẫn của bài viết; các link cũ sẽ không còn truy cập được."
                    ) : slugPreview ? (
                      <>
                        Đường dẫn: <span className="font-mono">/blog/{slugPreview}</span>. Để trống
                        để tự tạo từ tiêu đề.
                      </>
                    ) : (
                      "Để trống để tự tạo từ tiêu đề."
                    )
                  }
                >
                  <Input
                    id="blog-slug"
                    placeholder="iphone-17-ra-mat"
                    autoComplete="off"
                    aria-invalid={errors.slug ? true : undefined}
                    className="font-mono"
                    {...register("slug")}
                  />
                </Field>

                <Field
                  label="Mô tả ngắn"
                  htmlFor="blog-excerpt"
                  required
                  error={errors.excerpt?.message}
                  hint={`${excerptLength}/300 ký tự · hiển thị ở trang danh sách bài viết`}
                >
                  <Textarea
                    id="blog-excerpt"
                    className="min-h-24"
                    placeholder="Tóm tắt nội dung chính của bài viết…"
                    aria-invalid={errors.excerpt ? true : undefined}
                    {...register("excerpt")}
                  />
                </Field>

                <Field
                  label="Nội dung"
                  htmlFor="blog-content"
                  required
                  error={errors.content?.message}
                >
                  <Controller
                    control={control}
                    name="content"
                    render={({ field }) => (
                      <RichTextEditor
                        id="blog-content"
                        value={field.value ?? ""}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        invalid={Boolean(errors.content)}
                      />
                    )}
                  />
                </Field>
              </div>
            </Card>
          </div>

          <aside className="min-w-0 space-y-6 lg:sticky lg:top-28">
            <Card>
              <CardHeader>
                <CardTitle>Ảnh đại diện</CardTitle>
              </CardHeader>
              <ImageUploader
                currentUrl={blog?.thumbnail}
                picked={picked}
                onPick={(image) => {
                  setPicked(image);
                  setThumbnailError(undefined);
                }}
                onClearPicked={() => setPicked(null)}
                aspectClassName="aspect-[3/2]"
                alt="Ảnh đại diện bài viết"
                disabled={saving}
              />
              {thumbnailError ? (
                <p role="alert" className="mt-3 text-xs text-danger">
                  {thumbnailError}
                </p>
              ) : (
                <p className="mt-3 text-xs text-muted-foreground">
                  Ảnh được tự cắt theo tỉ lệ 3:2 (1200×800).
                </p>
              )}
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Xuất bản</CardTitle>
              </CardHeader>

              <div className="grid gap-5">
                <Field label="Trạng thái" htmlFor="blog-status" error={errors.status?.message}>
                  <Controller
                    control={control}
                    name="status"
                    render={({ field }) => (
                      <Select
                        id="blog-status"
                        value={field.value}
                        onValueChange={(value) => field.onChange(value as BlogStatus)}
                        options={BLOG_STATUS_OPTIONS}
                      />
                    )}
                  />
                </Field>

                {status === "published" && (
                  <Field
                    label="Thời điểm xuất bản"
                    htmlFor="blog-published-at"
                    error={errors.publishedAt?.message}
                    hint={
                      isScheduled
                        ? "Bài sẽ hiển thị cho khách hàng từ thời điểm này (hẹn giờ)."
                        : "Để trống để xuất bản ngay (hoặc giữ giờ xuất bản cũ). Chọn thời điểm tương lai để hẹn giờ."
                    }
                  >
                    <Input
                      id="blog-published-at"
                      type="datetime-local"
                      {...register("publishedAt")}
                    />
                  </Field>
                )}

                <Controller
                  control={control}
                  name="isFeatured"
                  render={({ field }) => (
                    <SwitchField
                      title="Bài viết nổi bật"
                      description="Hiển thị ở khu vực nổi bật của trang blog."
                      checked={field.value ?? false}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
              </div>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Tags</CardTitle>
              </CardHeader>
              <Field
                htmlFor="blog-tags"
                error={errors.tags?.message ?? errors.tags?.find?.((tag) => tag)?.message}
                hint={`Tối đa ${MAX_BLOG_TAGS} tags, mỗi tag không quá ${MAX_BLOG_TAG_LENGTH} ký tự. Nhấn Enter hoặc dấu phẩy để thêm.`}
              >
                <Controller
                  control={control}
                  name="tags"
                  render={({ field }) => (
                    <TagInput
                      id="blog-tags"
                      value={field.value ?? []}
                      onChange={field.onChange}
                      maxLength={MAX_BLOG_TAG_LENGTH}
                      placeholder="Ví dụ: iphone, tin tức"
                      invalid={Boolean(errors.tags)}
                    />
                  )}
                />
              </Field>
            </Card>
          </aside>
        </div>

        <StickyActionBar>
          <p className="text-sm text-muted-foreground">
            {dirty ? "Bạn có thay đổi chưa lưu." : "Chưa có thay đổi nào."}
          </p>
          <div className="flex gap-2">
            <Link to={PATHS.blogs} className={buttonVariants({ variant: "ghost" })}>
              Hủy
            </Link>
            <Button type="submit" disabled={saving}>
              {saving ? <CircleNotch className="animate-spin" /> : <FloppyDisk weight="bold" />}
              {isEdit ? "Lưu thay đổi" : status === "published" ? "Đăng bài" : "Lưu bản nháp"}
            </Button>
          </div>
        </StickyActionBar>
      </form>
    </div>
  );
}
