import { Extension } from '@tiptap/core'
import { Plugin, PluginKey } from '@tiptap/pm/state'

/**
 * Normalize pasted HTML from Word/Google Docs toward CrabDoc-friendly blocks and marks.
 * Strips style/class, maps common tags to semantic equivalents.
 */
function normalizePastedHTML(html) {
  if (!html || typeof html !== 'string') {return html}
  const out = html
    // Remove style and class attributes so we don't carry over Word/Docs styling
    .replace(/\s*(?:style|class)=["'][^"']*["']/gi, '')
    // Word uses o:paragraph, etc.; keep block structure
    .replace(/<o:p>\s*<\/o:p>/gi, '')
    .replace(/<span[^>]*>/gi, '')
    .replace(/<\/span>/gi, '')
  // Collapse multiple spaces/newlines in text (optional)
  return out
}

/**
 * Extension: paste normalization (Word/Docs → clean HTML) and paste-as-plain-text (Shift+Paste).
 */
export const PasteNormalizeExtension = Extension.create({
  name: 'pasteNormalize',

  addOptions() {
    return {
      normalizeHTML: true,
      pasteAsPlainTextModifier: 'shift', // 'shift' = Shift key for plain-text paste
    }
  },

  transformPastedHTML(html) {
    if (!this.options.normalizeHTML) {return html}
    return normalizePastedHTML(html)
  },

  addProseMirrorPlugins() {
    const editor = this.editor
    const modifier = this.options.pasteAsPlainTextModifier

    return [
      new Plugin({
        key: new PluginKey('pasteNormalizePlainText'),
        props: {
          handlePaste(view, event) {
            if (!event.clipboardData) {return false}
            const usePlain =
              modifier === 'shift' ? event.shiftKey : modifier === 'meta' && (event.metaKey || event.ctrlKey)
            if (!usePlain) {return false}
            const text = event.clipboardData.getData('text/plain')
            if (!text) {return false}
            event.preventDefault()
            editor.commands.insertContent(text)
            return true
          },
        },
      }),
    ]
  },
})
