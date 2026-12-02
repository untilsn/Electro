import { FacebookLogo, LinkedinLogo, XLogo, type Icon } from "@phosphor-icons/react";

interface ShareTarget {
  id: string;
  label: string;
  icon: Icon;
  getUrl: (url: string, title: string) => string;
}

const TARGETS: ShareTarget[] = [
  {
    id: "facebook",
    label: "Chia sẻ lên Facebook",
    icon: FacebookLogo,
    getUrl: (url) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
  },
  {
    id: "x",
    label: "Chia sẻ lên X",
    icon: XLogo,
    getUrl: (url, title) =>
      `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
  },
  {
    id: "linkedin",
    label: "Chia sẻ lên LinkedIn",
    icon: LinkedinLogo,
    getUrl: (url) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
  },
];

const BlogShare = ({ title }: { title: string }) => {
  const url = window.location.href;

  return (
    <div className="flex items-center gap-3 text-sm text-gray-600">
      <span>Chia sẻ:</span>
      {TARGETS.map(({ id, label, icon: Icon, getUrl }) => (
        <a
          key={id}
          href={getUrl(url, title)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className="flex size-8 items-center justify-center rounded-full border border-border text-gray-600 transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
        >
          <Icon className="size-4" />
        </a>
      ))}
    </div>
  );
};

export default BlogShare;
