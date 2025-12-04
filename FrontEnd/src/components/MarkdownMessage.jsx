import React from 'react';

/**
 * Component to render markdown-formatted messages
 */
const MarkdownMessage = ({ content, className = '' }) => {
  const formatMarkdown = (text) => {
    if (!text) return '';

    // Escape HTML first to prevent XSS
    let html = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    // Convert **bold** to <strong> (handle multiple occurrences)
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    // Convert *italic* to <em> (but not if it's part of **)
    // First, protect already processed **bold** text
    html = html.replace(/\*(?!\*)([^*]+?)(?<!\*)\*/g, '<em>$1</em>');

    // Split into paragraphs (double line breaks)
    const paragraphs = html.split(/\n\n+/);
    
    const formattedParagraphs = paragraphs.map(para => {
      let formatted = para.trim();
      
      // Handle lists
      const lines = formatted.split('\n');
      const processedLines = [];
      let inList = false;
      let listType = null;
      let listItems = [];

      lines.forEach((line, lineIndex) => {
        const trimmed = line.trim();
        if (!trimmed) {
          if (inList) {
            processedLines.push(`<${listType}>${listItems.join('')}</${listType}>`);
            inList = false;
            listType = null;
            listItems = [];
          }
          return;
        }
        
        // Check for numbered list (1. item, 2. item, etc.)
        const numberedMatch = trimmed.match(/^\d+\.\s+(.+)$/);
        // Check for bullet list (- item, but not * which might be italic)
        const bulletMatch = trimmed.match(/^[-]\s+(.+)$/);

        if (numberedMatch) {
          if (!inList || listType !== 'ol') {
            if (inList) {
              processedLines.push(`</${listType}>`);
            }
            listType = 'ol';
            inList = true;
            listItems = [];
          }
          listItems.push(`<li>${numberedMatch[1]}</li>`);
        } else if (bulletMatch) {
          if (!inList || listType !== 'ul') {
            if (inList) {
              processedLines.push(`</${listType}>`);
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
          // Regular text line
          if (lineIndex > 0 && processedLines.length > 0 && !processedLines[processedLines.length - 1].endsWith('</ol>') && !processedLines[processedLines.length - 1].endsWith('</ul>')) {
            processedLines.push('<br>');
          }
          processedLines.push(trimmed);
        }
      });

      if (inList) {
        processedLines.push(`<${listType}>${listItems.join('')}</${listType}>`);
      }

      return processedLines.join('');
    });

    // Wrap each paragraph in <p> tags, but not lists
    return formattedParagraphs
      .map(p => {
        const trimmed = p.trim();
        if (!trimmed) return '';
        
        // If it already starts with <ul> or <ol>, don't wrap in <p>
        if (trimmed.startsWith('<ul>') || trimmed.startsWith('<ol>')) {
          return trimmed;
        }
        
        // Wrap in paragraph
        return `<p>${trimmed}</p>`;
      })
      .filter(p => p)
      .join('');
  };

  const formattedContent = formatMarkdown(content);

  return (
    <div 
      className={className}
      dangerouslySetInnerHTML={{ __html: formattedContent }}
    />
  );
};

export default MarkdownMessage;

