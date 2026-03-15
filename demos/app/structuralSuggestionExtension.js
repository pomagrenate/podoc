import { Extension } from '@tiptap/core'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'

const MAX_TITLE_LENGTH = 80
const KEY = new PluginKey('structuralSuggestion')

function looksLikeTitle(paragraph) {
  if (!paragraph || paragraph.type?.name !== 'paragraph') {
    return false
  }
  const text = paragraph.textContent?.trim() || ''
  if (text.length === 0 || text.length > MAX_TITLE_LENGTH) {
    return false
  }
  if (text.includes('\n')) {
    return false
  }
  if (text.endsWith('.')) {
    return false
  }
  return true
}

function getSuggestions(state) {
  if (!state?.doc) {
    return null
  }
  const { doc } = state
  if (doc.childCount === 0) {
    return null
  }
  const first = doc.firstChild
  if (!looksLikeTitle(first)) {
    return null
  }
  return { pos: 1, end: 1 + first.nodeSize }
}

export const StructuralSuggestionExtension = Extension.create({
  name: 'structuralSuggestion',

  addProseMirrorPlugins() {
    const editor = this.editor
    return [
      new Plugin({
        key: KEY,
        state: {
          init(_, state) {
            return getSuggestions(state)
          },
          apply(tr, value) {
            if (!tr.docChanged) {
              return value
            }
            // Plugin apply only receives (tr, value); use tr.doc (new doc after transaction)
            return getSuggestions({ doc: tr.doc })
          },
        },
        props: {
          decorations(state) {
            const suggestion = KEY.getState(state)
            if (!suggestion) {
              return null
            }
            const widget = document.createElement('span')
            widget.className = 'crabdoc-structural-suggestion'
            const btn = document.createElement('button')
            btn.type = 'button'
            btn.textContent = 'Apply as heading?'
            btn.className = 'crabdoc-structural-suggestion-btn'
            btn.addEventListener('click', () => {
              const first = editor.state.doc.firstChild
              if (!first) {
                return
              }
              const from = 1
              const to = from + first.nodeSize - 1
              editor.chain().focus().setTextSelection({ from, to }).setNode('heading', { level: 1 }).run()
            })
            widget.appendChild(btn)
            return DecorationSet.create(state.doc, [Decoration.widget(suggestion.end, widget, { side: 1 })])
          },
        },
      }),
    ]
  },
})
