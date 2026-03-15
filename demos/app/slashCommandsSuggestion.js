import { computePosition, flip, shift } from '@floating-ui/dom'
import { posToDOMRect, ReactRenderer } from '@tiptap/react'

import SlashCommandsList from './SlashCommandsList.jsx'

function updatePosition(editor, element) {
  const virtualElement = {
    getBoundingClientRect: () => posToDOMRect(editor.view, editor.state.selection.from, editor.state.selection.to),
  }
  computePosition(virtualElement, element, {
    placement: 'bottom-start',
    strategy: 'absolute',
    middleware: [shift(), flip()],
  }).then(({ x, y, strategy }) => {
    element.style.width = 'max-content'
    element.style.position = strategy
    element.style.left = `${x}px`
    element.style.top = `${y}px`
  })
}

const ALL_ITEMS = [
  {
    title: 'Heading 1',
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setNode('heading', { level: 1 }).run(),
  },
  {
    title: 'Heading 2',
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setNode('heading', { level: 2 }).run(),
  },
  {
    title: 'Heading 3',
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setNode('heading', { level: 3 }).run(),
  },
  {
    title: 'Heading 4',
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setNode('heading', { level: 4 }).run(),
  },
  {
    title: 'Heading 5',
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setNode('heading', { level: 5 }).run(),
  },
  {
    title: 'Heading 6',
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setNode('heading', { level: 6 }).run(),
  },
  {
    title: 'Paragraph',
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setParagraph().run(),
  },
  {
    title: 'Bullet list',
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).toggleBulletList().run(),
  },
  {
    title: 'Numbered list',
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).toggleOrderedList().run(),
  },
  {
    title: 'Code block',
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).toggleCodeBlock().run(),
  },
  {
    title: 'Blockquote',
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).toggleBlockquote().run(),
  },
  {
    title: 'Horizontal rule',
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setHorizontalRule().run(),
  },
  {
    title: 'Table (3×3)',
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
  },
  {
    title: 'Table (4×4)',
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).insertTable({ rows: 4, cols: 4, withHeaderRow: true }).run(),
  },
  { title: 'Bold', command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setMark('bold').run() },
  {
    title: 'Italic',
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setMark('italic').run(),
  },
  {
    title: 'Strike',
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setMark('strike').run(),
  },
  { title: 'Code', command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setMark('code').run() },
  {
    title: 'Move block up',
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).moveBlockUp().run(),
  },
  {
    title: 'Move block down',
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).moveBlockDown().run(),
  },
  {
    title: 'Duplicate block',
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).duplicateBlock().run(),
  },
  {
    title: 'Delete block',
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).deleteBlock().run(),
  },
]

export const slashCommandsSuggestion = {
  items: ({ query }) => ALL_ITEMS.filter(item => item.title.toLowerCase().includes(query.toLowerCase())).slice(0, 10),

  render: () => {
    let component

    return {
      onStart: props => {
        component = new ReactRenderer(SlashCommandsList, {
          props,
          editor: props.editor,
        })
        if (!props.clientRect) {
          return
        }
        component.element.style.position = 'absolute'
        document.body.appendChild(component.element)
        updatePosition(props.editor, component.element)
      },

      onUpdate(props) {
        component.updateProps(props)
        if (!props.clientRect) {
          return
        }
        updatePosition(props.editor, component.element)
      },

      onKeyDown(props) {
        if (props.event.key === 'Escape') {
          component.destroy()
          return true
        }
        return component.ref?.onKeyDown(props) ?? false
      },

      onExit() {
        if (component.element.parentNode) {
          component.element.remove()
        }
        component.destroy()
      },
    }
  },
}
