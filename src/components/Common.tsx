import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  Bookmark,
  Check,
  CheckCircle2,
  CircleDashed,
  CircleDot,
  Clock3,
  Download,
  Languages,
  Moon,
  RotateCcw,
  Sun,
  Upload,
  X,
} from 'lucide-react'
import { usePlayer } from '../context'
import { Avatar, Flame, ProjectIcon } from './Art'
import { statusOf, streak, validateProfile, type Entry, type Profile } from '../profile'
import type { Challenge, Level } from '../challenges/model'

export function Logo() {
  return (
    <a href="#/" className="brand">
      <img width="35" height="32" alt="" src="./bug.svg" />
      BugTime
    </a>
  )
}

export function Preferences({ compact = false }: { compact?: boolean }) {
  const { p, set, t, profile } = usePlayer()
  const lang = t('English', '中文')
  const theme = p.dark ? t('切换到浅色模式', 'Light mode') : t('切换到深色模式', 'Dark mode')
  return (
    <div className="preferences">
      {!compact && (
        <a href="#/progress" className="streak" title={t('连续通关天数', 'Daily streak')}>
          <Flame />
          {streak(p.days)}
          {t(' 天', 'd')}
        </a>
      )}
      <button
        type="button"
        title={lang}
        aria-label={lang}
        className="icon-btn"
        onClick={() => set((prev) => ({ ...prev, lang: p.lang === 'zh' ? 'en' : 'zh' }))}
      >
        <Languages />
      </button>
      <button
        type="button"
        title={theme}
        aria-label={theme}
        className="icon-btn"
        onClick={() => set((prev) => ({ ...prev, dark: !p.dark }))}
      >
        {p.dark ? <Sun /> : <Moon />}
      </button>
      {!compact && (
        <button
          className="avatar-btn"
          title={p.name}
          aria-label={t('个人设置', 'Player settings')}
          onClick={profile}
        >
          <Avatar variant={p.avatar} />
        </button>
      )}
    </div>
  )
}

export function Difficulty({ level }: { level: Level }) {
  const { t } = usePlayer()
  return (
    <span className={'difficulty level-' + level}>
      <span className="bars" aria-hidden>
        <i />
        <i />
        <i />
      </span>
      {[t('简单', 'Easy'), t('中等', 'Medium'), t('困难', 'Hard')][level - 1]}
    </span>
  )
}

export function Project({ name }: { name: string }) {
  return (
    <span className="project">
      <ProjectIcon name={name} />
      {name}
    </span>
  )
}
export function Estimate({ minutes }: { minutes: number }) {
  const { t } = usePlayer()
  return (
    <span className="estimate">
      <Clock3 size={16} />
      {minutes} {t('分钟', 'min')}
    </span>
  )
}
export function Status({ entry }: { entry?: Entry }) {
  const { t } = usePlayer()
  const state = statusOf(entry)
  const [Icon, label] = {
    solved: [CheckCircle2, t('已通关', 'Solved')],
    active: [CircleDot, t('进行中', 'In progress')],
    practice: [RotateCcw, t('已练习', 'Practiced')],
    new: [CircleDashed, t('未开始', 'Not started')],
  }[state] as [typeof CircleDashed, string]
  return (
    <span className={'status ' + state} title={label}>
      <Icon size={17} />
      <span>{label}</span>
    </span>
  )
}

export function BookmarkBtn({ task }: { task: Challenge }) {
  const { p, update, t, notify } = usePlayer()
  const saved = !!p.entries[task.key]?.saved
  const label = saved ? t('取消收藏', 'Remove bookmark') : t('收藏题目', 'Bookmark')
  return (
    <button
      title={label}
      className={'bookmark icon-btn' + (saved ? ' selected' : '')}
      aria-label={label + ' ' + t(...task.title)}
      aria-pressed={saved}
      onClick={() => {
        update(task.key, { saved: !saved })
        notify(saved ? t('已取消收藏', 'Bookmark removed') : t('已加入我的收藏', 'Added to bookmarks'))
      }}
    >
      <Bookmark fill={saved ? 'currentColor' : 'none'} />
    </button>
  )
}

export function Modal({
  title,
  close,
  children,
  wide = false,
  hideHeading = false,
}: {
  title: string
  close: () => void
  children: ReactNode
  wide?: boolean
  hideHeading?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const { t } = usePlayer()
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={wide ? 'modal wide' : 'modal'}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        const rect = ref.current!.getBoundingClientRect()
        if (
          e.target === ref.current &&
          (e.clientX < rect.left ||
            e.clientX > rect.right ||
            e.clientY < rect.top ||
            e.clientY > rect.bottom)
        )
          close()
      }}
    >
      {!hideHeading && <h2>{title}</h2>}
      <button className="icon-btn close" onClick={close} aria-label={t('关闭', 'Close')}>
        <X />
      </button>
      {children}
    </dialog>
  )
}

export function Settings({ close }: { close: () => void }) {
  const { p, set, t, notify } = usePlayer()
  const [name, rename] = useState(p.name)
  const [avatar, select] = useState(p.avatar)
  const fileRef = useRef<HTMLInputElement>(null)
  const [restore, setRestore] = useState<Profile>()
  const [error, setError] = useState('')
  return (
    <Modal close={close} title={t('个人设置', 'Player settings')}>
      <div className="avatar-choices">
        {[0, 1, 2, 3].map((v) => (
          <button
            key={v}
            className={avatar === v ? 'picked' : ''}
            onClick={() => select(v)}
            aria-label={t('头像', 'Avatar') + ' ' + (v + 1)}
            aria-pressed={avatar === v}
          >
            <Avatar variant={v} size={50} />
          </button>
        ))}
      </div>
      <label className="form-label">
        {t('昵称', 'Player name')}
        <input
          className="field"
          value={name}
          maxLength={24}
          onChange={(e) => rename(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing && name.trim()) {
              set({ ...p, name: name.trim(), avatar })
              close()
            }
          }}
        />
      </label>
      <div className="local-options">
        <h3>{t('本地进度', 'Local progress')}</h3>
        <p>
          {t(
            '草稿与战绩保存在这个浏览器中。换设备前可导出备份。',
            'Your work is saved in this browser. Export a backup to move devices.',
          )}
        </p>
        <div className="row">
          <a
            className="btn light"
            href={'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(p))}
            download="bugtime-progress.json"
          >
            <Download />
            {t('导出', 'Export')}
          </a>
          <button className="btn light" onClick={() => fileRef.current?.click()}>
            <Upload />
            {t('导入', 'Import')}
          </button>
        </div>
        <input
          ref={fileRef}
          type="file"
          hidden
          accept="application/json,.json"
          onChange={async (e) => {
            const file = e.target.files?.[0]
            if (!file) return
            e.target.value = ''
            setError('')
            try {
              if (file.size > 5000000) throw Error()
              setRestore(validateProfile(JSON.parse(await file.text())))
            } catch {
              setRestore(undefined)
              setError(
                t('无法读取，请选择有效的 BugTime 进度文件。', 'Choose a valid BugTime progress file.'),
              )
            }
          }}
        />
        {error && (
          <p role="alert" className="danger">
            {error}
          </p>
        )}
        {restore && (
          <div className="restore">
            <p>
              {t(
                '将覆盖本机进度，包括现有草稿。请确认备份来自你自己。',
                'Importing replaces local progress and drafts. Only use your own backups.',
              )}
            </p>
            <button
              className="btn primary"
              onClick={() => {
                set(restore)
                close()
                notify(t('已导入进度', 'Progress restored'))
              }}
            >
              {t('确认覆盖', 'Replace local progress')}
            </button>
          </div>
        )}
      </div>
      <button
        className="btn primary full"
        disabled={!name.trim()}
        onClick={() => {
          set({ ...p, name: name.trim(), avatar })
          close()
          notify(t('设置已保存', 'Profile saved'))
        }}
      >
        <Check />
        {t('保存设置', 'Save settings')}
      </button>
    </Modal>
  )
}
