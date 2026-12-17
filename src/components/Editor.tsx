import { useLayoutEffect, useRef, useImperativeHandle, type Ref } from 'react'
import { EditorState } from '@codemirror/state'
import {
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
  drawSelection,
  highlightSpecialChars,
} from '@codemirror/view'
import {
  indentWithTab,
  defaultKeymap,
  history,
  historyKeymap,
  isolateHistory,
  undo,
  redo,
  undoDepth,
  redoDepth,
} from '@codemirror/commands'
import { bracketMatching, indentOnInput, syntaxHighlighting, HighlightStyle } from '@codemirror/language'
import { tags as tag } from '@lezer/highlight'
import { javascript } from '@codemirror/lang-javascript'
import { closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete'
import { usePlayer } from '../context'

const syntax = HighlightStyle.define([
  { tag: [tag.keyword, tag.modifier], color: '#d2a9ff' },
  { tag: [tag.number, tag.bool, tag.null, tag.atom], color: '#ffb683' },
  { tag: [tag.string, tag.regexp, tag.special(tag.string)], color: '#a6e38e' },
  { tag: [tag.className, tag.typeName, tag.standard(tag.name)], color: '#f2ce85' },
  { tag: [tag.operator, tag.operatorKeyword], color: '#89dcff' },
  { tag: [tag.function(tag.variableName), tag.function(tag.propertyName)], color: '#91baff' },
  { tag: tag.comment, color: '#9196b5', fontStyle: 'italic' },
  { tag: tag.propertyName, color: '#91e1ce' },
  { tag: [tag.variableName, tag.definition(tag.variableName)], color: '#f5f3ff' },
  { tag: tag.invalid, color: '#ff7d98' },
])
const theme = EditorView.theme(
  {
    '&': { height: '100%', color: '#e9eaf6', backgroundColor: '#191a2a', fontSize: 'var(--font-size)' },
    '&.cm-focused': { outline: 'none' },
    '.cm-content': { padding: '15px 0', caretColor: '#c3ff9c' },
    '.cm-line': { padding: '0 12px' },
    '.cm-scroller': {
      fontFamily: 'var(--mono)',
      lineHeight: '1.75',
      overflow: 'auto',
      overscrollBehavior: 'contain',
    },
    '.cm-gutters': {
      backgroundColor: 'transparent',
      border: 'none',
      fontSize: '.92em',
      color: '#8689a3',
      paddingRight: '3px',
    },
    '.cm-lineNumbers .cm-gutterElement': { padding: '0 8px 0 16px', minWidth: '42px' },
    '.cm-cursor': { borderLeftColor: '#c3ff9c', borderLeftWidth: '2px' },
    '.cm-activeLine,.cm-activeLineGutter': { backgroundColor: '#26273c' },
    '.cm-activeLineGutter': { color: '#fff' },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection': {
      backgroundColor: '#4b456c',
    },
    '&.cm-focused .cm-matchingBracket': { backgroundColor: '#5b648c80', outline: '1px solid #8274a4' },
  },
  { dark: true },
)

export type EditorHandle = { restore: (code: string) => void; undo: () => void; redo: () => void }
export default function Editor({
  ref,
  initial,
  change,
  onHistory,
  run,
  font,
}: {
  ref?: Ref<EditorHandle>
  initial: string
  onHistory: (previous: boolean, next: boolean) => void
  change: (text: string) => void
  run: () => void
  font: number
}) {
  const { t, notify } = usePlayer()
  const container = useRef<HTMLDivElement>(null)
  const current = useRef<EditorView | null>(null)
  const limit = () =>
    notify(t('代码长度上限为 20,000 个字符。', 'Code is limited to 20,000 characters.'))
  const props = useRef({ run, change, onHistory, limit })
  props.current = { run, change, onHistory, limit }
  const label = t('JavaScript 代码编辑器', 'JavaScript code editor')
  useImperativeHandle(
    ref,
    () => ({
      restore(code) {
        const view = current.current!
        view.dispatch({
          changes: { from: 0, to: view.state.doc.length, insert: code },
          selection: { anchor: 0 },
          scrollIntoView: true,
          annotations: isolateHistory.of('full'),
        })
      },
      undo() {
        if (current.current) undo(current.current)
      },
      redo() {
        if (current.current) redo(current.current)
      },
    }),
    [],
  )
  useLayoutEffect(() => {
    const view = new EditorView({
      parent: container.current!,
      state: EditorState.create({
        doc: initial,
        extensions: [
          lineNumbers(),
          highlightActiveLineGutter(),
          highlightActiveLine(),
          highlightSpecialChars(),
          history(),
          javascript(),
          closeBrackets(),
          drawSelection(),
          indentOnInput(),
          bracketMatching(),
          syntaxHighlighting(syntax),
          theme,
          EditorView.lineWrapping,
          EditorView.contentAttributes.of({
            'aria-label': label,
            autocorrect: 'off',
            autocapitalize: 'off',
            spellcheck: 'false',
          }),
          keymap.of([
            {
              key: 'Mod-Enter',
              run() {
                props.current.run()
                return true
              },
            },
            ...closeBracketsKeymap,
            ...defaultKeymap,
            ...historyKeymap,
            indentWithTab,
          ]),
          EditorView.updateListener.of((transaction) => {
            if (transaction.docChanged) {
              props.current.change(transaction.state.doc.toString())
              props.current.onHistory(undoDepth(transaction.state) > 0, redoDepth(transaction.state) > 0)
            }
          }),
          EditorState.transactionFilter.of((tr) => {
            if (tr.newDoc.length <= 20000) return tr
            queueMicrotask(() => props.current.limit())
            return []
          }),
        ],
      }),
    })
    current.current = view
    props.current.onHistory(false, false)
    return () => {
      view.destroy()
      current.current = null
    }
  }, [])
  useLayoutEffect(() => {
    current.current?.contentDOM.setAttribute('aria-label', label)
  }, [label])
  return (
    <div
      className="editor"
      ref={container}
      style={{ '--font-size': font + 'px' } as React.CSSProperties}
    />
  )
}
