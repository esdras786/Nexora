import React from 'react';
import DOMPurify from 'dompurify';

/**
 * Composant sécurisant le rendu de HTML depuis la base de données.
 * Utilise DOMPurify pour neutraliser les balises scripts (XSS).
 */
const SafeHTML = ({ html, className, as: Tag = 'div' }) => {
  const sanitizedHTML = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      'b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'ol', 'li',
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'span', 'div', 'img', 'blockquote'
    ],
    ALLOWED_ATTR: ['href', 'title', 'target', 'src', 'alt', 'class', 'style', 'rel']
  });

  return (
    <Tag 
      className={className}
      dangerouslySetInnerHTML={{ __html: sanitizedHTML }} 
    />
  );
};

export default SafeHTML;
