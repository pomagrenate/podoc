import { Extension } from '@tiptap/core'
import Suggestion from '@tiptap/suggestion'

import { slashCommandsSuggestion } from './slashCommandsSuggestion.js'

export const SlashCommandsExtension = Extension.create({
  name: 'slashCommands',

  addOptions() {
    return {
      suggestion: {
        ...slashCommandsSuggestion,
        command: ({ editor, range, props }) => {
          props.command({ editor, range })
        },
      },
    }
  },

  addProseMirrorPlugins() {
    return [
      Suggestion({
        editor: this.editor,
        char: '/',
        ...this.options.suggestion,
      }),
    ]
  },
})
