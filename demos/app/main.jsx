import '../src/Examples/Default/React/styles.scss'
import './app.css'

import DragHandle from '@tiptap/extension-drag-handle-react'
import { TableKit } from '@tiptap/extension-table'
import { TextStyleKit } from '@tiptap/extension-text-style'
import Typography from '@tiptap/extension-typography'
import { Markdown } from '@tiptap/markdown'
import { EditorContent, useEditor, useEditorState } from '@tiptap/react'
import { BubbleMenu as BubbleMenuComponent, FloatingMenu as FloatingMenuComponent } from '@tiptap/react/menus'
import StarterKit from '@tiptap/starter-kit'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'

import { AppToolbar } from './AppToolbar.jsx'
import { BlockCommandsExtension } from './blockCommandsExtension.js'
import { Docs } from './Docs.jsx'
import { generateLargeDoc } from './largeDocContent.js'
import { PasteNormalizeExtension } from './pasteNormalizeExtension.js'
import { SlashCommandsExtension } from './slashCommandsExtension.js'
import { StructuralSuggestionExtension } from './structuralSuggestionExtension.js'

const DEFAULT_CONTENT = `
<h1>Welcome to Crab Doc</h1>
<p>
  This is your document. Edit here — <strong>bold</strong>, <em>italic</em>, lists, headings, code blocks, and more.
</p>
<p>
  Type <code>/</code> for commands, or use the toolbar above.
</p>
`

function getInitialContent() {
  const params = new URLSearchParams(window.location.search)
  const large = params.get('large')
  if (large) {
    const n = Math.min(2000, Math.max(100, parseInt(large, 10) || 1000))
    return generateLargeDoc(n)
  }
  return DEFAULT_CONTENT
}

const fullExtensions = [
  StarterKit,
  TextStyleKit,
  TableKit,
  SlashCommandsExtension,
  BlockCommandsExtension,
  PasteNormalizeExtension,
  Markdown,
  Typography,
  StructuralSuggestionExtension,
]

function useLargeDocParam() {
  const params = new URLSearchParams(window.location.search)
  return params.get('large')
}

function usePagesParam() {
  const params = new URLSearchParams(window.location.search)
  return params.get('pages') === '1'
}

function PerformancePanel() {
  const [metrics, setMetrics] = useState({ firstPaint: null, scrollFps: null, memory: null })
  const rafRef = useRef(null)
  const frameCountRef = useRef(0)
  const lastTimeRef = useRef(0)

  useEffect(() => {
    const paintEntries = performance.getEntriesByType?.('paint')
    const fcp = paintEntries?.find(e => e.name === 'first-contentful-paint')
    const fp = paintEntries?.find(e => e.name === 'first-paint')
    setMetrics(m => ({ ...m, firstPaint: fcp?.startTime ?? fp?.startTime ?? null }))
  }, [])

  useEffect(() => {
    let ticking = false
    const onScroll = () => {
      if (!ticking) {
        ticking = true
        rafRef.current = requestAnimationFrame(() => {
          frameCountRef.current += 1
          ticking = false
        })
      }
    }
    const interval = setInterval(() => {
      const now = performance.now()
      const dt = (now - lastTimeRef.current) / 1000
      lastTimeRef.current = now
      const fps = dt > 0 ? Math.round(frameCountRef.current / dt) : 0
      frameCountRef.current = 0
      setMetrics(m => ({ ...m, scrollFps: fps }))
    }, 1000)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      clearInterval(interval)
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (typeof performance?.memory?.usedJSHeapSize !== 'number') {
      return
    }
    const read = () => setMetrics(m => ({ ...m, memory: Math.round(performance.memory.usedJSHeapSize / 1024 / 1024) }))
    read()
    const id = setInterval(read, 2000)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="crabdoc-perf-panel">
      <strong>Performance</strong>
      {metrics.firstPaint != null && <span>First paint: {metrics.firstPaint.toFixed(0)} ms</span>}
      {metrics.scrollFps != null && <span>Scroll FPS: {metrics.scrollFps}</span>}
      {metrics.memory != null && <span>JS heap: {metrics.memory} MB</span>}
    </div>
  )
}

function BubbleMenuContent({ editor }) {
  const state = useEditorState({
    editor,
    selector: ctx => ({
      isBold: ctx.editor.isActive('bold'),
      isItalic: ctx.editor.isActive('italic'),
      isStrike: ctx.editor.isActive('strike'),
      isCode: ctx.editor.isActive('code'),
      isLink: ctx.editor.isActive('link'),
    }),
  })
  if (!editor) {
    return null
  }
  return (
    <div className="crabdoc-bubble-menu">
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleBold().run()}
        className={state?.isBold ? 'is-active' : ''}
      >
        Bold
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleItalic().run()}
        className={state?.isItalic ? 'is-active' : ''}
      >
        Italic
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleStrike().run()}
        className={state?.isStrike ? 'is-active' : ''}
      >
        Strike
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleCode().run()}
        className={state?.isCode ? 'is-active' : ''}
      >
        Code
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleLink({ href: '' }).run()}
        className={state?.isLink ? 'is-active' : ''}
      >
        Link
      </button>
    </div>
  )
}

function CrabDocEditor() {
  const largeParam = useLargeDocParam()
  const pagesParam = usePagesParam()
  const initialContentRef = useRef(null)
  if (initialContentRef.current === null) {
    initialContentRef.current = getInitialContent()
  }
  const extensions = useMemo(() => [...fullExtensions], [])
  const editorOptions = useMemo(
    () => ({
      extensions,
      content: initialContentRef.current,
      editable: true,
    }),
    [extensions],
  )
  const editor = useEditor(editorOptions, [])

  const exportAsHTML = () => {
    if (!editor) {
      return
    }
    const html = editor.getHTML()
    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'document.html'
    a.click()
    URL.revokeObjectURL(url)
  }

  const exportAsMarkdown = () => {
    if (!editor?.getMarkdown) {
      return
    }
    const md = editor.getMarkdown()
    const blob = new Blob([md], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'document.md'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <div className="crabdoc-toolbar-bar">
        <button type="button" className="crabdoc-toolbar-btn" onClick={exportAsHTML}>
          Export HTML
        </button>
        <button type="button" className="crabdoc-toolbar-btn" onClick={exportAsMarkdown}>
          Export Markdown
        </button>
        <span className="crabdoc-toolbar-hint">Shift+Paste = plain text</span>
      </div>
      {largeParam && <PerformancePanel />}
      <div className="crabdoc-editor-card">
        <AppToolbar editor={editor} />
        <div className={pagesParam ? 'crabdoc-page-view' : ''}>
          {editor && (
            <>
              <DragHandle editor={editor} nested>
                <div className="crabdoc-drag-handle" title="Drag to move" />
              </DragHandle>
              <BubbleMenuComponent editor={editor} options={{ duration: 100, placement: 'bottom' }}>
                <BubbleMenuContent editor={editor} />
              </BubbleMenuComponent>
              <FloatingMenuComponent
                editor={editor}
                shouldShow={({ state }) => {
                  const { $from } = state.selection
                  const parent = $from.parent
                  return parent.type.name !== 'doc' && parent.content.size === 0
                }}
              >
                <div className="floating-menu-hint">Type / for commands</div>
              </FloatingMenuComponent>
            </>
          )}
          <EditorContent editor={editor} />
        </div>
      </div>
    </>
  )
}

function editorUrl(opts = {}) {
  const params = new URLSearchParams()
  if (opts.pages) {
    params.set('pages', '1')
  }
  if (opts.large) {
    params.set('large', String(opts.large))
  }
  const q = params.toString()
  return `/app/${q ? `?${q}` : ''}`
}

const TAB_EDITOR = 'editor'
const TAB_HELP = 'help'
const TAB_EXAMPLES = 'examples'

function getInitialTab() {
  if (typeof window === 'undefined') {
    return TAB_EDITOR
  }
  const t = new URLSearchParams(window.location.search).get('tab')
  if (t === 'help') {
    return TAB_HELP
  }
  if (t === 'examples') {
    return TAB_EXAMPLES
  }
  return TAB_EDITOR
}

function App() {
  const [activeTab, setActiveTab] = useState(getInitialTab)
  const search = typeof window !== 'undefined' ? window.location.search : ''
  const params = new URLSearchParams(search)
  const pagesOn = params.get('pages') === '1'
  const large = params.get('large')

  const setTab = tab => {
    setActiveTab(tab)
    const url = new URL(window.location.href)
    url.searchParams.set('tab', tab)
    window.history.replaceState({}, '', url.pathname + url.search)
  }

  return (
    <div className="crabdoc-app">
      <header className="crabdoc-header">
        <h1 className="crabdoc-logo">
          <a
            href="/app/"
            className="crabdoc-logo-link"
            onClick={e => {
              e.preventDefault()
              setTab(TAB_EDITOR)
            }}
          >
            Crab Doc
          </a>
        </h1>
        <nav className="crabdoc-nav">
          <button
            type="button"
            className={`crabdoc-tab ${activeTab === TAB_EDITOR ? 'crabdoc-tab-active' : ''}`}
            onClick={() => setTab(TAB_EDITOR)}
          >
            Editor
          </button>
          <button
            type="button"
            className={`crabdoc-tab ${activeTab === TAB_HELP ? 'crabdoc-tab-active' : ''}`}
            onClick={() => setTab(TAB_HELP)}
          >
            Help
          </button>
          <button
            type="button"
            className={`crabdoc-tab ${activeTab === TAB_EXAMPLES ? 'crabdoc-tab-active' : ''}`}
            onClick={() => setTab(TAB_EXAMPLES)}
          >
            Examples
          </button>
          {activeTab === TAB_EDITOR && (
            <a
              href={
                pagesOn
                  ? editorUrl({ large: large || undefined })
                  : editorUrl({ pages: true, large: large || undefined })
              }
              className={pagesOn ? 'crabdoc-nav-active' : ''}
              title={pagesOn ? 'Hide page view' : 'Show document as pages'}
            >
              {pagesOn ? 'Hide page view' : 'Page view'}
            </a>
          )}
        </nav>
      </header>
      <main className="crabdoc-main crabdoc-main-full">
        <div className={`crabdoc-panel ${activeTab === TAB_EDITOR ? 'crabdoc-panel-visible' : 'crabdoc-panel-hidden'}`}>
          <CrabDocEditor />
        </div>
        <div className={`crabdoc-panel ${activeTab === TAB_HELP ? 'crabdoc-panel-visible' : 'crabdoc-panel-hidden'}`}>
          <Docs onBack={() => setTab(TAB_EDITOR)} />
        </div>
        <div
          className={`crabdoc-panel ${activeTab === TAB_EXAMPLES ? 'crabdoc-panel-visible' : 'crabdoc-panel-hidden'}`}
        >
          <div className="crabdoc-examples-frame">
            <iframe title="Examples" src="/preview/" />
          </div>
        </div>
      </main>
    </div>
  )
}

const root = document.getElementById('root')
if (root) {
  createRoot(root).render(React.createElement(App))
}
