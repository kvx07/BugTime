import { renderCard } from '../card'
import { useEffect, useRef, useState } from 'react'
import { Check, Clipboard, Download, Share2 } from 'lucide-react'
import { usePlayer, playLink } from '../context'
import type { Win } from '../profile'
import { clock } from '../profile'
import type { Challenge } from '../challenges/model'
import { Modal } from './Common'

export default function Share({ task, win, close }: { task: Challenge; win: Win; close: () => void }) {
  const { p, t } = usePlayer()
  const ref = useRef<HTMLCanvasElement>(null)
  const [png, setPng] = useState('')
  const [copied, copy] = useState(false)
  const [failed, setFailed] = useState(false)
  const url = /^https?:$/.test(location.protocol)
    ? new URL(playLink(task.number), location.origin + location.pathname).href
    : ''
  const file = 'BugTime-' + task.number + '.png'
  const title = t(...task.title)
  const label = win.revealed ? t('完成练习', 'Practice complete') : t('修复成功', 'Bug fixed')
  const caption = `BugTime #${task.number} · ${task.source.name}\n${title}\n${label} · ${clock(win.seconds)} · ${task.tests.length}/${task.tests.length} ${t('通过', 'passed')}`
  const text = url ? caption + '\n' + url : caption
  useEffect(() => {
    const canvas = ref.current!
    const context = canvas.getContext('2d')!
    const city = new Image()
    city.src = document.querySelector<HTMLLinkElement>('#city')!.href
    let ignore = false
    Promise.all([city.decode().catch(() => {}), document.fonts.ready]).then(() => {
      if (ignore) return
      renderCard(context, city.naturalWidth ? city : null, task, win, p)
      setPng(canvas.toDataURL('image/png'))
    })
    return () => {
      ignore = true
    }
  }, [task, win, p.name, p.lang, label, title])
  async function copyResult() {
    try {
      await navigator.clipboard.writeText(text)
      copy(true)
    } catch {
      setFailed(true)
    }
  }
  async function share() {
    try {
      const blob = await new Promise<Blob | null>((resolve) => ref.current!.toBlob(resolve))
      const files = blob ? [new File([blob], file, { type: 'image/png' })] : []
      const shareFiles = files.length && navigator.canShare?.({ files })
      await navigator.share({
        title: 'BugTime',
        text: caption,
        ...(url ? { url } : {}),
        ...(shareFiles ? { files } : {}),
      })
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setFailed(true)
    }
  }
  return (
    <Modal title={t('分享战绩', 'Share result')} close={close} wide>
      <canvas width="1200" height="630" ref={ref} className="card-canvas" aria-label={caption} />
      <p className="note">
        {!url
          ? t(
              '离线版只分享战绩，不会附带文件路径。',
              'Offline results never include your local file path.',
            )
          : t(
              '图片不含代码。题目链接沿用此站点的访问权限。',
              'The image contains no code. Challenge links use the access settings of this site.',
            )}
      </p>
      <div className="share-actions">
        {png && (
          <a className="btn primary" href={png} download={file}>
            <Download />
            {t('保存图片', 'Save image')}
          </a>
        )}
        <button className="btn light" onClick={copyResult}>
          {copied ? <Check /> : <Clipboard />}
          {copied
            ? t('已复制', 'Copied')
            : !url
              ? t('复制战绩', 'Copy result')
              : t('复制战绩和链接', 'Copy result & link')}
        </button>
        {typeof navigator.share === 'function' && (
          <button className="btn soft" onClick={share}>
            <Share2 />
            {t('分享', 'Share')}
          </button>
        )}
      </div>
      {failed && (
        <textarea
          className="field fallback"
          readOnly
          autoFocus
          onFocus={(e) => e.target.select()}
          value={text}
        />
      )}
    </Modal>
  )
}
