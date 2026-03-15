import { Extension } from '@tiptap/core'

/**
 * Returns the shallowest block ancestor of the selection: { depth, from, to, node } or null.
 */
function getBlockRange(state) {
  const { selection } = state
  const $from = selection.$from
  for (let d = $from.depth; d > 0; d -= 1) {
    const node = $from.node(d)
    if (node.isBlock) {
      return {
        depth: d,
        from: $from.before(d),
        to: $from.after(d),
        node,
      }
    }
  }
  return null
}

export const BlockCommandsExtension = Extension.create({
  name: 'blockCommands',

  addCommands() {
    return {
      moveBlockUp:
        () =>
        ({ state, dispatch }) => {
          const block = getBlockRange(state)
          if (!block) {
            return false
          }
          const { depth, from, to } = block
          const index = state.selection.$from.index(depth)
          if (index <= 0) {
            return false
          }
          const prevFrom = state.selection.$from.posAtIndex(index - 1, depth - 1)
          const slice = state.doc.slice(from, to)
          const tr = state.tr.delete(from, to).insert(prevFrom, slice.content)
          if (dispatch) {
            dispatch(tr.scrollIntoView())
          }
          return true
        },

      moveBlockDown:
        () =>
        ({ state, dispatch }) => {
          const block = getBlockRange(state)
          if (!block) {
            return false
          }
          const { depth, from, to, node } = block
          const index = state.selection.$from.index(depth)
          const parent = state.selection.$from.node(depth - 1)
          if (index >= parent.childCount - 1) {
            return false
          }
          const nextSibling = parent.child(index + 1)
          const nextFrom = state.selection.$from.posAtIndex(index + 1, depth - 1)
          const nextTo = nextFrom + nextSibling.nodeSize
          const slice = state.doc.slice(from, to)
          const tr = state.tr.delete(from, to).insert(nextTo - node.nodeSize, slice.content)
          if (dispatch) {
            dispatch(tr.scrollIntoView())
          }
          return true
        },

      duplicateBlock:
        () =>
        ({ state, dispatch }) => {
          const block = getBlockRange(state)
          if (!block) {
            return false
          }
          const { from, to } = block
          const slice = state.doc.slice(from, to)
          const tr = state.tr.insert(to, slice.content)
          if (dispatch) {
            dispatch(tr.scrollIntoView())
          }
          return true
        },

      deleteBlock:
        () =>
        ({ state, dispatch }) => {
          const block = getBlockRange(state)
          if (!block) {
            return false
          }
          const { from, to } = block
          const tr = state.tr.delete(from, to)
          if (dispatch) {
            dispatch(tr.scrollIntoView())
          }
          return true
        },
    }
  },
})
