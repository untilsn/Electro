import * as yup from "yup";

import { BLOG_STATUSES } from "@/types/blog";
import { MAX_BLOG_TAG_LENGTH, MAX_BLOG_TAGS } from "@/constants/blogConstant";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Văn bản thuần của HTML (bỏ thẻ) – dùng kiểm tra "nội dung có chữ hay không" */
export const htmlToText = (html: string) =>
  html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

export const blogFormSchema = yup.object({
  title: yup
    .string()
    .trim()
    .required("Vui lòng nhập tiêu đề")
    .min(5, "Tiêu đề phải có ít nhất 5 ký tự")
    .max(200, "Tiêu đề không được quá 200 ký tự"),
  slug: yup
    .string()
    .trim()
    .lowercase()
    .max(200, "Slug không được quá 200 ký tự")
    .default("")
    .test(
      "slug-format",
      "Slug chỉ gồm chữ thường, số và dấu gạch ngang (vd: iphone-17-ra-mat)",
      (value) => !value || SLUG_REGEX.test(value),
    ),
  excerpt: yup
    .string()
    .trim()
    .required("Vui lòng nhập mô tả ngắn")
    .min(10, "Mô tả ngắn phải có ít nhất 10 ký tự")
    .max(300, "Mô tả ngắn không được quá 300 ký tự"),
  content: yup
    .string()
    .default("")
    .test(
      "content-min",
      "Nội dung quá ngắn (tối thiểu 10 ký tự)",
      (value) => htmlToText(value ?? "").length >= 10,
    ),
  tags: yup
    .array()
    .of(
      yup
        .string()
        .trim()
        .max(MAX_BLOG_TAG_LENGTH, `Mỗi tag không quá ${MAX_BLOG_TAG_LENGTH} ký tự`)
        .required(),
    )
    .default([])
    .max(MAX_BLOG_TAGS, `Tối đa ${MAX_BLOG_TAGS} tags`),
  status: yup.string().oneOf(BLOG_STATUSES).required(),
  isFeatured: yup.boolean().default(false),
  /** Giá trị của <input type="datetime-local"> hoặc rỗng */
  publishedAt: yup.string().default(""),
});

export type BlogFormValues = yup.InferType<typeof blogFormSchema>;
