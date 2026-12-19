type EmailLinkProps = {
  href: string;
  className?: string;
  innerHtml: string;
};

function escapeAttribute(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Cloudflare Email Address Obfuscation leaves anchors between these comments
 * alone, so the mailto link stays clickable without the decode URL.
 */
export default function EmailLink({ href, className, innerHtml }: EmailLinkProps) {
  const classAttribute = className ? ` class="${escapeAttribute(className)}"` : "";
  return (
    <span
      className="contents"
      dangerouslySetInnerHTML={{
        __html: `<!--email_off--><a href="${escapeAttribute(href)}"${classAttribute}>${innerHtml}</a><!--/email_off-->`,
      }}
    />
  );
}
