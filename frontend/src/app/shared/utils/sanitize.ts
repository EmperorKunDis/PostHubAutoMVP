import DOMPurify, { Config } from 'dompurify';

/**
 * Sanitizes HTML content using DOMPurify to prevent XSS attacks.
 *
 * This is the ONLY approved method for sanitizing user-generated HTML.
 * NEVER use custom regex sanitization or bypassSecurityTrust* functions.
 *
 * @param dirty - Untrusted HTML content
 * @param options - Optional configuration for allowed tags/attributes
 * @returns Sanitized HTML string safe for innerHTML binding
 */
export function sanitizeHtml(dirty: string, options?: {
  allowedTags?: string[];
  allowedAttributes?: string[];
}): string {
  const config: Config = {
    ALLOWED_TAGS: options?.allowedTags || [
      'p', 'br', 'strong', 'em', 'u', 's', 'del', 'ins',
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'ul', 'ol', 'li',
      'a', 'blockquote', 'code', 'pre',
      'div', 'span', 'img',
      'table', 'thead', 'tbody', 'tr', 'th', 'td'
    ],
    ALLOWED_ATTR: options?.allowedAttributes || [
      'href', 'target', 'rel', 'class', 'src', 'alt', 'title'
    ],
    // Security configurations
    ALLOW_DATA_ATTR: false,
    ALLOW_UNKNOWN_PROTOCOLS: false,
    SAFE_FOR_TEMPLATES: true,
    // Force external links to open in new tab with security
    ADD_ATTR: ['target', 'rel'],
    // Return string instead of TrustedHTML
    RETURN_TRUSTED_TYPE: false,
  };

  // First sanitization pass - force string return type
  const clean = DOMPurify.sanitize(dirty, config) as string;

  // Post-process to ensure all external links have proper security attributes
  const parser = new DOMParser();
  const doc = parser.parseFromString(clean, 'text/html');

  // Add security attributes to all external links
  const links = doc.querySelectorAll('a[href^="http"]');
  links.forEach(link => {
    link.setAttribute('target', '_blank');
    link.setAttribute('rel', 'noopener noreferrer');
  });

  return doc.body.innerHTML;
}
