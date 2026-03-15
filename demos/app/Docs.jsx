import React from 'react'

export function Docs({ onBack }) {
  return (
    <div className="crabdoc-docs">
      <h1>Help</h1>

      <section>
        <h2>How to use</h2>
        <p>
          You have one editor with everything included: type normally, use the toolbar for format and blocks, or type{' '}
          <code>/</code> for quick commands (headings, lists, tables). Export as HTML or Markdown with the buttons above
          the editor.
        </p>
      </section>

      <section>
        <h2>Page view</h2>
        <p>
          Click <strong>Page view</strong> in the header to see your document as stacked pages (A4). A line appears
          every page height so you know where one page ends. Click <strong>Hide page view</strong> to return to the
          normal scroll.
        </p>
      </section>

      <section>
        <h2>Try a long document</h2>
        <p>To test the editor with lots of content (e.g. scroll performance), use a sample long document:</p>
        <p>
          <a href="/app/?large=1000" className="crabdoc-docs-cta">
            Load long sample (1000 blocks)
          </a>
        </p>
        <p className="crabdoc-docs-muted">
          This opens the editor with pre-filled paragraphs and a small performance panel. It’s only for testing.
        </p>
      </section>

      <p className="crabdoc-docs-back">
        {onBack ? (
          <button type="button" className="crabdoc-docs-back-btn" onClick={onBack}>
            ← Back to editor
          </button>
        ) : (
          <a href="/app/">← Back to editor</a>
        )}
      </p>
    </div>
  )
}
