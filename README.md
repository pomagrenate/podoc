# Crab Doc

**Crab Doc** is a headless, framework-agnostic rich text editor for the web. It is customizable and extendable through extensions, and gives you full control over the UI and behavior. The editor is built on [ProseMirror](https://github.com/ProseMirror/prosemirror).

## What is Crab Doc?

Crab Doc is a rich text editor that you can plug into React, Vue, Svelte, or plain JavaScript. It ships without a default toolbar or theme so you can build the experience that fits your product.

- **Headless** – No built-in UI. You design the toolbar, menus, and styling.
- **Framework-agnostic** – Use it with React, Vue, or vanilla JS.
- **Extension-based** – Add formatting, nodes, and behavior via extensions. Compose only what you need.
- **Customizable** – Define your own extensions and nodes.

## Getting started

### Install

Use **Yarn** (recommended) in this repository:

```bash
yarn install
```

### Build

```bash
yarn build
```

### Development (see the editor in the browser)

1. Start the demo app:

   ```bash
   yarn dev
   ```

2. Open in your browser: **http://localhost:5173**

   (If port 5173 is already in use, stop the other app or you’ll see an error; the server uses a fixed port.)

   You’ll see **Crab Doc** — the real editor. Start typing, use the toolbar (bold, headings, lists, etc.), or open **Examples** in the header to browse more demos.

### Scripts

| Command | Description |
|--------|-------------|
| `yarn build` | Build all packages (Turborepo) |
| `yarn dev` | Start the demos in development mode |
| `yarn lint` | Run ESLint |
| `yarn lint:fix` | Format and fix lint issues |
| `yarn test` | Build and run tests |
| `yarn serve` | Build demos and serve on port 3000 |

## Project structure

- **`packages/`** – Core editor and extensions (e.g. `@tiptap/core`, extensions).
- **`packages-deprecated/`** – Deprecated packages kept for compatibility.
- **`demos/`** – Demo app and examples.

This monorepo is managed with **Yarn workspaces** and **Turborepo**.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to contribute to Crab Doc.

## License

MIT. See [LICENSE.md](LICENSE.md) for details.
