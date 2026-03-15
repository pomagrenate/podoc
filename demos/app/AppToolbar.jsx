import { useEditorState } from '@tiptap/react'
import React, { useState } from 'react'

function toolbarStateSelector(ctx) {
  const { editor } = ctx
  return {
    isBold: editor.isActive('bold') ?? false,
    canBold: editor.can().chain().toggleBold().run() ?? false,
    isItalic: editor.isActive('italic') ?? false,
    canItalic: editor.can().chain().toggleItalic().run() ?? false,
    isStrike: editor.isActive('strike') ?? false,
    canStrike: editor.can().chain().toggleStrike().run() ?? false,
    isCode: editor.isActive('code') ?? false,
    canCode: editor.can().chain().toggleCode().run() ?? false,
    isParagraph: editor.isActive('paragraph') ?? false,
    isHeading1: editor.isActive('heading', { level: 1 }) ?? false,
    isHeading2: editor.isActive('heading', { level: 2 }) ?? false,
    isHeading3: editor.isActive('heading', { level: 3 }) ?? false,
    isBulletList: editor.isActive('bulletList') ?? false,
    isOrderedList: editor.isActive('orderedList') ?? false,
    isCodeBlock: editor.isActive('codeBlock') ?? false,
    isBlockquote: editor.isActive('blockquote') ?? false,
    canUndo: editor.can().chain().undo().run() ?? false,
    canRedo: editor.can().chain().redo().run() ?? false,
  }
}

export function AppToolbar({ editor }) {
  const [tableOpen, setTableOpen] = useState(false)
  const state = useEditorState({ editor, selector: toolbarStateSelector })

  if (!editor) {return null}

  const canInsertTable = Boolean(editor.chain?.().insertTable)

  return (
    <div className="crabdoc-toolbar">
      <div className="crabdoc-toolbar-group">
        <span className="crabdoc-toolbar-label">Format</span>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          disabled={!state?.canBold}
          className={state?.isBold ? 'is-active' : ''}
          title="Bold"
        >
          <strong>B</strong>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          disabled={!state?.canItalic}
          className={state?.isItalic ? 'is-active' : ''}
          title="Italic"
        >
          <em>I</em>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleStrike().run()}
          disabled={!state?.canStrike}
          className={state?.isStrike ? 'is-active' : ''}
          title="Strikethrough"
        >
          S
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleCode().run()}
          disabled={!state?.canCode}
          className={state?.isCode ? 'is-active' : ''}
          title="Code"
        >
          &lt;/&gt;
        </button>
      </div>
      <div className="crabdoc-toolbar-sep" />
      <div className="crabdoc-toolbar-group">
        <span className="crabdoc-toolbar-label">Block</span>
        <button
          type="button"
          onClick={() => editor.chain().focus().setParagraph().run()}
          className={state?.isParagraph ? 'is-active' : ''}
          title="Paragraph"
        >
          P
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          className={state?.isHeading1 ? 'is-active' : ''}
          title="Heading 1"
        >
          H1
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={state?.isHeading2 ? 'is-active' : ''}
          title="Heading 2"
        >
          H2
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className={state?.isHeading3 ? 'is-active' : ''}
          title="Heading 3"
        >
          H3
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={state?.isBulletList ? 'is-active' : ''}
          title="Bullet list"
        >
          • List
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={state?.isOrderedList ? 'is-active' : ''}
          title="Numbered list"
        >
          1. List
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          className={state?.isCodeBlock ? 'is-active' : ''}
          title="Code block"
        >
          Code
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={state?.isBlockquote ? 'is-active' : ''}
          title="Blockquote"
        >
          “
        </button>
      </div>
      {canInsertTable && (
        <>
          <div className="crabdoc-toolbar-sep" />
          <div className="crabdoc-toolbar-group crabdoc-toolbar-table-wrap">
            <span className="crabdoc-toolbar-label">Table</span>
            <div className="crabdoc-toolbar-dropdown">
              <button
                type="button"
                className="crabdoc-toolbar-btn-dropdown"
                onClick={() => setTableOpen(!tableOpen)}
                title="Insert table"
              >
                Table ▾
              </button>
              {tableOpen && (
                <>
                  <div className="crabdoc-toolbar-dropdown-backdrop" onClick={() => setTableOpen(false)} />
                  <div className="crabdoc-toolbar-dropdown-menu">
                    <button
                      type="button"
                      onClick={() => {
                        editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
                        setTableOpen(false)
                      }}
                    >
                      3 × 3 (with header)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        editor.chain().focus().insertTable({ rows: 4, cols: 4, withHeaderRow: true }).run()
                        setTableOpen(false)
                      }}
                    >
                      4 × 4 (with header)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        editor.chain().focus().insertTable({ rows: 5, cols: 5, withHeaderRow: true }).run()
                        setTableOpen(false)
                      }}
                    >
                      5 × 5 (with header)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        editor.chain().focus().insertTable({ rows: 3, cols: 3 }).run()
                        setTableOpen(false)
                      }}
                    >
                      3 × 3 (plain)
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </>
      )}
      <div className="crabdoc-toolbar-sep" />
      <div className="crabdoc-toolbar-group">
        <button
          type="button"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!state?.canUndo}
          title="Undo"
        >
          Undo
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!state?.canRedo}
          title="Redo"
        >
          Redo
        </button>
      </div>
    </div>
  )
}
