/**
 * Strict allowlist HTML sanitizer for rich-text LMS notes.
 * Uses native DOMParser (zero external dependencies) to strip scripts,
 * iframes, event handlers, and unsafe URL schemes while keeping safe
 * formatting tags (headings, lists, tables, blockquotes, code, images).
 */
const ALLOWED_TAGS = new Set([
  "p", "br", "hr", "div", "span",
  "h1", "h2", "h3", "h4", "h5", "h6",
  "b", "strong", "i", "em", "u", "s", "strike", "del", "mark", "small", "sub", "sup",
  "ul", "ol", "li",
  "blockquote", "pre", "code",
  "table", "thead", "tbody", "tfoot", "tr", "th", "td",
  "a", "img",
]);

const DROP_WITH_CONTENT = new Set([
  "script", "style", "iframe", "object", "embed", "noscript", "template", "svg", "math", "form", "input", "button", "textarea", "select",
]);

const ALLOWED_ATTRS = new Set([
  "href", "title", "target", "rel",
  "src", "alt", "width", "height",
  "colspan", "rowspan", "align", "class",
]);

function isSafeUrl(raw, allowDataImage = false) {
  const val = String(raw || "").trim();
  if (!val) return false;
  if (val.startsWith("/") || val.startsWith("#")) return true;
  if (allowDataImage && /^data:image\/(png|jpe?g|gif|webp);base64,/i.test(val)) return true;
  try {
    const parsed = new URL(val, window.location.origin);
    return ["http:", "https:", "mailto:", "tel:"].includes(parsed.protocol);
  } catch {
    return false;
  }
}

export function sanitizeHtml(dirty) {
  const input = String(dirty ?? "");
  if (!input) return "";
  if (typeof window === "undefined" || typeof DOMParser === "undefined") {
    return input
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  const doc = new DOMParser().parseFromString(input, "text/html");

  const walk = (node) => {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === 8) {
        // Strip HTML comments
        child.remove();
        continue;
      }
      if (child.nodeType !== 1) continue;

      const tag = child.tagName.toLowerCase();
      if (DROP_WITH_CONTENT.has(tag)) {
        child.remove();
        continue;
      }

      if (!ALLOWED_TAGS.has(tag)) {
        // Unwrap disallowed element but keep safe text/descendants
        walk(child);
        while (child.firstChild) {
          node.insertBefore(child.firstChild, child);
        }
        child.remove();
        continue;
      }

      for (const attr of Array.from(child.attributes)) {
        const name = attr.name.toLowerCase();
        if (name.startsWith("on") || !ALLOWED_ATTRS.has(name)) {
          child.removeAttribute(attr.name);
          continue;
        }
        if (name === "href" && !isSafeUrl(attr.value, false)) {
          child.removeAttribute(attr.name);
        } else if (name === "src" && !isSafeUrl(attr.value, true)) {
          child.removeAttribute(attr.name);
        }
      }

      if (tag === "a") {
        child.setAttribute("rel", "noopener noreferrer");
        if (child.getAttribute("href") && !child.getAttribute("target")) {
          child.setAttribute("target", "_blank");
        }
      }

      walk(child);
    }
  };

  walk(doc.body);
  return doc.body.innerHTML;
}

export default sanitizeHtml;
