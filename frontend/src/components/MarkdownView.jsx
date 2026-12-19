import { Markdown } from '@tanstack/markdown/react';

// Note bodies are user content, so they are rendered safely. TanStack Markdown
// builds React elements (no innerHTML) and by default:
// - escapes raw HTML: `<script>…</script>` in a note shows as text
// - removes javascript:, vbscript:, file: and dangerous data: URLs
// `allowHtml` is never turned on here.

// Links leave the app in a new tab, without giving that page access to ours.
function SafeLink({ children, ...props }) {
  return (
    <a {...props} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

// A blocked image URL arrives as src="" (which would make the browser load
// this page again), so such images are not rendered at all.
function SafeImage({ src, alt, ...props }) {
  if (!src) return null;
  return <img {...props} src={src} alt={alt ?? ''} loading="lazy" referrerPolicy="no-referrer" />;
}

const components = { a: SafeLink, img: SafeImage };

export default function MarkdownView({ text }) {
  if (!text.trim()) return <p className="text-sm text-slate-400 italic">Ky shënim është bosh.</p>;
  return (
    <div className="markdown text-sm text-slate-700">
      <Markdown components={components}>{text}</Markdown>
    </div>
  );
}
