import '../src/Examples/Default/React/styles.scss'
import './app.css'

import { TextStyleKit } from '@tiptap/extension-text-style'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import React from 'react'
import { createRoot } from 'react-dom/client'

import { MenuBar } from '../src/Examples/Default/React/MenuBar.tsx'

const extensions = [TextStyleKit, StarterKit]

function CrabDocEditor() {
  const editor = useEditor({
    extensions,
    content: `
<h1>Welcome to Crab Doc</h1>
<p>
  This is your document. Edit here — <strong>bold</strong>, <em>italic</em>, lists, headings, code blocks, and more.
</p>
<p>
  Use the toolbar above or try <code>**markdown**</code> shortcuts. Your content is the product.
</p>
`,
  })

  return (
    <>
      <MenuBar editor={editor} />
      <EditorContent editor={editor} />
    </>
  )
}

function App() {
  return (
    <div className="crabdoc-app">
      <header className="crabdoc-header">
        <h1 className="crabdoc-logo">Crab Doc</h1>
        <nav>
          <a href="/preview/">Examples</a>
        </nav>
      </header>
      <main className="crabdoc-main">
        <CrabDocEditor />
      </main>
    </div>
  )
}

const root = document.getElementById('root')
if (root) {
  createRoot(root).render(React.createElement(App))
}
