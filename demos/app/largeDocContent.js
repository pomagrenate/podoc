/**
 * Generate JSON content for a large document (N blocks) for performance testing.
 * @param {number} blockCount - Number of block nodes (paragraphs, headings).
 * @returns {import('@tiptap/core').JSONContent}
 */
export function generateLargeDoc(blockCount = 1000) {
  const content = []
  for (let i = 0; i < blockCount; i += 1) {
    if (i % 10 === 0) {
      content.push({
        type: 'heading',
        attrs: { level: 2 },
        content: [{ type: 'text', text: `Section ${i / 10 + 1}` }],
      })
    } else {
      content.push({
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: `Paragraph ${i + 1}. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.`,
          },
        ],
      })
    }
  }
  return { type: 'doc', content }
}
