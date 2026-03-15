import React, { useEffect, useImperativeHandle, useRef, useState } from 'react'

function SlashCommandsList(props, ref) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const listRef = useRef(null)

  const selectItem = index => {
    const item = props.items[index]
    if (item) {props.command(item)}
  }

  const upHandler = () => {
    setSelectedIndex(i => (i + props.items.length - 1) % props.items.length)
  }

  const downHandler = () => {
    setSelectedIndex(i => (i + 1) % props.items.length)
  }

  const enterHandler = () => {
    selectItem(selectedIndex)
  }

  useEffect(() => setSelectedIndex(0), [props.items])

  useEffect(() => {
    const el = listRef.current
    if (!el) {return}
    const selected = el.querySelector('[data-selected="true"]')
    if (selected) {selected.scrollIntoView({ block: 'nearest' })}
  }, [selectedIndex])

  useImperativeHandle(ref, () => ({
    onKeyDown: ({ event }) => {
      if (event.key === 'ArrowUp') {
        upHandler()
        return true
      }
      if (event.key === 'ArrowDown') {
        downHandler()
        return true
      }
      if (event.key === 'Enter') {
        enterHandler()
        return true
      }
      return false
    },
  }))

  return (
    <div className="slash-commands-list" ref={listRef}>
      {props.items.length ? (
        props.items.map((item, index) => (
          <button
            type="button"
            key={item.title}
            className={index === selectedIndex ? 'is-selected' : ''}
            data-selected={index === selectedIndex}
            onClick={() => selectItem(index)}
          >
            {item.title}
          </button>
        ))
      ) : (
        <div className="slash-commands-empty">No result</div>
      )}
    </div>
  )
}

export default React.forwardRef(SlashCommandsList)
