import { useEffect, useRef, useState } from 'react'
import { Check, Clipboard, Download, Share2 } from 'lucide-react'
import { usePlayer } from '../context'
import { renderSprintCard } from '../card'
import { scoreOf, sprintDeck, sprintURL, type SprintState } from '../sprint'
import { Modal } from './Common'

interface Props {
  seed: string
  round?: SprintState
  close: () => void
}

export default function SprintShare({ seed, round, close }: Props) {
  const { p, t } = usePlayer()
  const canvas = useRef<HTMLCanvasElement>(null)
  const field = useRef<HTMLTextAreaElement>(null)
  const [image, setImage] = useState('')
  const [copied, copy] = useState(false)
  const [manual, select] = useState(false)
  const score = round && scoreOf(round)
  const url = sprintURL(seed, score)
  const title = 'BugTime · ' + t('补丁速答', 'Patch Sprint')
  const challenge = round
    ? round.answers.map((a) => (a === 0 ? '🟩' : '🟥')).join('') + '  ' + score + '/5'
    : t('5 个开源 Bug，你能修好几个？', 'Five open-source bugs. How many can you fix?')
  const caption =
    title + '  ' + (seed[0] === 'r' ? '#' + seed.slice(1).toUpperCase() : seed) + '\n' + challenge
  const text = caption + (url ? '\n' + url : '')
  useEffect(() => {
    const context = canvas.current?.getContext('2d')
    if (!round || !context) return
    const city = new Image()
    city.src = document.querySelector<HTMLLinkElement>('#city')!.href
    let ignore = false
    Promise.all([city.decode().catch(() => {}), document.fonts.ready]).then(() => {
      if (ignore) return
      renderSprintCard(
        context,
        city.naturalWidth ? city : null,
        seed,
        round.answers,
        sprintDeck(seed).map(({ task }) => task.source.name),
        p.lang,
      )
      setImage(context.canvas.toDataURL('image/png'))
    })
    return () => {
      ignore = true
    }
  }, [seed, round, p.lang])
  async function toClipboard() {
    try {
      await navigator.clipboard.writeText(text)
      copy(true)
      select(false)
    } catch {
      field.current?.select()
      select(true)
    }
  }
  return (
    <Modal
      close={close}
      title={round ? t('分享速答成绩', 'Share sprint result') : t('邀请好友', 'Invite a friend')}
      wide
    >
      {round && (
        <canvas ref={canvas} width={1200} height={630} className="sprint-card" aria-label={caption} />
      )}
      <textarea
        className="field sprint-copy"
        value={text}
        readOnly
        ref={field}
        rows={url ? 4 : 2}
        onFocus={(e) => e.target.select()}
        aria-label={t('分享内容', 'Share text')}
      />
      <p className="sprint-privacy" role="status">
        {manual
          ? t('已选中文本，请手动复制。', 'The text is selected. Copy it manually.')
          : url
            ? round
              ? t(
                  '好友打开链接可挑战同一局。链接仅含局号和得分。',
                  'Friends can play the same set. The link contains only the round ID and score.',
                )
              : t(
                  '好友会拿到相同的五道题和选项顺序。',
                  'Your friend gets the same five bugs and the same choices.',
                )
            : t(
                '离线版仅分享文字或图片，不包含文件路径。',
                'Offline sharing leaves out the local file path.',
              )}
      </p>
      <div className="sprint-buttons">
        <button className="btn primary" onClick={toClipboard}>
          {copied ? <Check /> : <Clipboard />}
          {copied
            ? t('已复制', 'Copied')
            : url
              ? t('复制邀请', 'Copy invite')
              : t('复制内容', 'Copy text')}
        </button>
        {image && (
          <a className="btn light" download={'BugTime-sprint-' + seed + '.png'} href={image}>
            <Download />
            {t('保存图片', 'Download PNG')}
          </a>
        )}
        {typeof navigator.share === 'function' && (
          <button
            className="btn soft"
            onClick={async () => {
              try {
                await navigator.share({ title, text: caption, ...(url && { url }) })
              } catch (error) {
                if ((error as Error).name !== 'AbortError') {
                  field.current?.select()
                  select(true)
                }
              }
            }}
          >
            <Share2 />
            {t('分享', 'Share')}
          </button>
        )}
      </div>
    </Modal>
  )
}
