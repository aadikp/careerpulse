import pdfParse from 'pdf-parse/lib/pdf-parse.js';

/**
 * Custom page renderer for pdf-parse to calculate coordinate gaps between text items.
 * Prevents word concatenation issues on PDFs positioned with absolute coordinates.
 */
function customPageRender(pageData) {
  const render_options = {
    normalizeWhitespace: false,
    disableCombineTextItems: false
  };

  return pageData.getTextContent(render_options).then(function(textContent) {
    let lastY;
    let lastX;
    let lastWidth;
    let text = '';
    
    for (let item of textContent.items) {
      const currentY = item.transform[5];
      const currentX = item.transform[4];
      
      if (lastY !== undefined && Math.abs(currentY - lastY) > 5) {
        text += '\n' + item.str;
      } else {
        if (lastY !== undefined) {
          const gap = currentX - (lastX + lastWidth);
          if (gap > 1.5 && !item.str.startsWith(' ') && !text.endsWith(' ')) {
            text += ' ';
          }
        }
        text += item.str;
      }
      
      lastY = currentY;
      lastX = currentX;
      lastWidth = item.width;
    }
    
    return text;
  });
}

/**
 * Extracts and normalizes text from a PDF Buffer.
 * @param {Buffer} buffer - Raw PDF bytes from multer memory storage
 * @returns {Promise<string>} Cleaned extracted text string
 */
export function extractTextFromPDF(buffer) {
  return pdfParse(buffer, { pagerender: customPageRender }).then((data) => {
    return data.text
      .replace(/\f/g, '\n')
      .replace(/\r\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .replace(/([a-z0-9])([,;:])([a-zA-Z])/gi, '$1$2 $3')
      .trim();
  });
}
