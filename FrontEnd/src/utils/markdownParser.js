/**
 * Simple markdown parser for chatbot messages
 * Converts markdown syntax to HTML
 */
export const parseMarkdown = (text) => {
  if (!text) return '';

  let html = text;

  // Escape HTML to prevent XSS
  html = html
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Convert **bold** to <strong>
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

  // Convert *italic* to <em> (but not if it's part of **)
  html = html.replace(/(?<!\*)\*(?!\*)(.*?)(?<!\*)\*(?!\*)/g, '<em>$1</em>');

  // Convert numbered lists (1. item)
  html = html.replace(/^\d+\.\s+(.+)$/gm, '<li>$1</li>');
  
  // Convert bullet lists (- item or * item)
  html = html.replace(/^[-*]\s+(.+)$/gm, '<li>$1</li>');

  // Wrap consecutive <li> tags in <ol> or <ul>
  html = html.replace(/(<li>.*?<\/li>)/gs, (match) => {
    // Check if previous list item exists
    return match;
  });

  // Wrap lists in proper tags
  html = html.replace(/(<li>.*?<\/li>\n?)+/gs, (match) => {
    // Check if it starts with a number pattern
    const lines = match.split('\n');
    const firstLine = lines[0];
    if (/^\d+\./.test(firstLine)) {
      return '<ol>' + match.replace(/^\d+\.\s+/gm, '') + '</ol>';
    } else {
      return '<ul>' + match + '</ul>';
    }
  });

  // Convert line breaks to <br>
  html = html.replace(/\n/g, '<br>');

  // Convert multiple <br> to paragraph breaks
  html = html.replace(/(<br>\s*){2,}/g, '</p><p>');
  
  // Wrap in paragraph tags
  if (!html.startsWith('<ul>') && !html.startsWith('<ol>') && !html.startsWith('<li>')) {
    html = '<p>' + html + '</p>';
  }

  // Clean up empty paragraphs
  html = html.replace(/<p><\/p>/g, '');
  html = html.replace(/<p>(<ul>|<ol>)/g, '$1');
  html = html.replace(/(<\/ul>|<\/ol>)<\/p>/g, '$1');

  return html;
};

/**
 * Format markdown for better display
 */
export const formatMarkdown = (text) => {
  if (!text) return '';

  let formatted = text;

  // Split by double line breaks to create paragraphs
  const paragraphs = formatted.split(/\n\n+/);

  return paragraphs.map(para => {
    let html = para.trim();

    // Convert **bold** to <strong>
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    // Convert *italic* to <em> (but not if it's part of **)
    html = html.replace(/(?<!\*)\*(?!\*)([^*]+?)(?<!\*)\*(?!\*)/g, '<em>$1</em>');

    // Handle lists
    const lines = html.split('\n');
    const processedLines = [];
    let inList = false;
    let listType = null;
    let listItems = [];

    lines.forEach((line, index) => {
      const trimmed = line.trim();
      
      // Check for numbered list
      const numberedMatch = trimmed.match(/^\d+\.\s+(.+)$/);
      // Check for bullet list
      const bulletMatch = trimmed.match(/^[-*]\s+(.+)$/);

      if (numberedMatch) {
        if (!inList || listType !== 'ol') {
          if (inList && listType === 'ul') {
            processedLines.push(`</ul>`);
          }
          listType = 'ol';
          inList = true;
          listItems = [];
        }
        listItems.push(`<li>${numberedMatch[1]}</li>`);
      } else if (bulletMatch) {
        if (!inList || listType !== 'ul') {
          if (inList && listType === 'ol') {
            processedLines.push(`</ol>`);
          }
          listType = 'ul';
          inList = true;
          listItems = [];
        }
        listItems.push(`<li>${bulletMatch[1]}</li>`);
      } else {
        if (inList) {
          processedLines.push(`<${listType}>${listItems.join('')}</${listType}>`);
          inList = false;
          listType = null;
          listItems = [];
        }
        if (trimmed) {
          processedLines.push(trimmed);
        }
      }
    });

    if (inList) {
      processedLines.push(`<${listType}>${listItems.join('')}</${listType}>`);
    }

    return processedLines.join('\n');
  }).join('\n\n');
};

