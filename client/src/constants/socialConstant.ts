import {
  FacebookLogo,
  InstagramLogo,
  PinterestLogo,
  TwitterLogo,
  YoutubeLogo,
  type Icon,
} from "@phosphor-icons/react";

export interface SocialLink {
  id: string;
  name: string;
  url: string;
  icon: Icon;
  /** Màu nền của nút tròn */
  className: string;
}

/** TEMPLATE: thay `url` bằng trang mạng xã hội thật của cửa hàng */
export const SOCIAL_LINKS: SocialLink[] = [
  {
    id: "facebook",
    name: "Facebook",
    url: "https://www.facebook.com/",
    icon: FacebookLogo,
    className: "bg-[#8e74e8]",
  },
  {
    id: "twitter",
    name: "Twitter",
    url: "https://twitter.com/",
    icon: TwitterLogo,
    className: "bg-[#75c5ee]",
  },
  {
    id: "instagram",
    name: "Instagram",
    url: "https://www.instagram.com/",
    icon: InstagramLogo,
    className: "bg-[#dd6c9c]",
  },
  {
    id: "youtube",
    name: "YouTube",
    url: "https://www.youtube.com/",
    icon: YoutubeLogo,
    className: "bg-[#e96060]",
  },
  {
    id: "pinterest",
    name: "Pinterest",
    url: "https://www.pinterest.com/",
    icon: PinterestLogo,
    className: "bg-[#e96060]",
  },
];
