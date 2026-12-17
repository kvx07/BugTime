import { siAxios, siD3, siReact, siThreedotjs, siZod } from 'simple-icons'
import { iconColors } from '../profile'

const paths: Record<string, [string, string]> = {
  React: [siReact.path, '#04bce8'],
  Axios: [siAxios.path, '#7846ec'],
  D3: [siD3.path, '#f58836'],
  'Three.js': [siThreedotjs.path, 'currentColor'],
  Zod: [siZod.path, '#347ed3'],
}

export function ProjectIcon({ name, size = 23 }: { name: string; size?: number }) {
  const icon = paths[name]
  return (
    <svg className="project-icon" aria-hidden width={size} height={size} viewBox="0 0 24 24">
      {icon ? (
        <path d={icon[0]} fill={icon[1]} />
      ) : name === 'Vue' ? (
        <>
          <path d="M0 2h5l7 12 7-12h5L12 23z" fill="#40b883" />
          <path d="M5 2h4l3 5 3-5h4l-7 12z" fill="#364b61" />
        </>
      ) : name === 'Day.js' ? (
        <>
          <circle cx="12" cy="12" r="11.5" fill="#ff6748" />
          <g stroke="#fff" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="7.3" />
            <path d="M12 8v4l3 1.6" />
          </g>
        </>
      ) : name === 'Lodash' ? (
        <>
          <path
            fill="currentColor"
            d="M1 1h4v12h6v3H1zm11 0h5.5Q24 1 24 8.5T17.5 16H12zm4 3v9h1.5q3 0 3-4.5T17.5 4Z"
            fillRule="evenodd"
          />
          <path fill="#3492fd" d="M1 19h23v4H1z" />
        </>
      ) : name === 'Vite' ? (
        <>
          <path d="M0 3l12 20L24 3 12 5z" fill="#8853ec" />
          <path d="M10 1L7 13l4-1-1 8 8-13-4 1L17 0z" fill="#ffd629" />
        </>
      ) : name === 'Prettier' ? (
        <>
          <rect width="24" height="24" rx="4" fill="#1d293d" />
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <g key={n}>
              <rect
                x="3"
                y={3.5 + n * 3}
                width={[6, 11, 4][n % 3]}
                height="1.8"
                rx=".6"
                fill={['#ffd86d', '#57cfdd', '#9ed681'][n % 3]}
              />
              <rect
                x={[10, 15, 8][n % 3]}
                y={3.5 + n * 3}
                width={[9, 6, 8][n % 3]}
                height="1.8"
                rx=".6"
                fill={['#f78383', '#9dd873', '#f7cb70'][n % 3]}
              />
            </g>
          ))}
        </>
      ) : name === 'Zustand' ? (
        <>
          <circle fill="#91664e" cx="5" cy="6" r="4" />
          <circle fill="#91664e" cx="19" cy="6" r="4" />
          <ellipse cx="12" cy="13" rx="11" ry="9" fill="#bd8457" />
          <circle cx="8" cy="11" r="1.5" />
          <circle cx="16" cy="11" r="1.5" />
          <ellipse cx="12" cy="16" rx="5" ry="3.5" fill="#fae2bb" />
          <ellipse cx="12" cy="15" rx="2" ry="1.4" />
        </>
      ) : (
        <>
          <rect x="1" y="1" width="22" height="22" rx="3" fill="#ffd94e" />
          <path d="M6 6v12m0-6h6m0-6v12m5-12v12" stroke="#26202c" strokeWidth="2.8" />
        </>
      )}
    </svg>
  )
}

export function Avatar({ variant = 0, size = 38 }: { variant?: number; size?: number }) {
  const color = iconColors[variant]
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      style={{ background: color + '40', borderRadius: '50%' }}
    >
      <path fill="#251f40" d="M2 20v-2h2v-2h2v-1H4v-2H3V7h1V5h2V3h3V2h5v1h2v3h1v8h-2v2h1v1h2v3z" />
      <path fill="#544764" d="M6 5h2V4h5V3h-3v1H7v1H5v3h1z" />
      <path fill="#ffce9b" d="M6 10h2V8h2V7h1v2h4v4h-1v2H7v-2H6z" />
      <path fill="#28213e" d="M9 10h1v2H9zm4 0h1v2h-1zm-3 3h3v1h-3z" />
      <path fill="#ee8c76" d="M7 12h2v1H7zm7 0h1v1h-1z" />
      <path
        fill={color}
        d="M3 8h1V6h1v4h1v4H3zm12-2h1v2h1v6h-1v-4h-1zM5 6V4h2V3h2V2h4v1H9v1H7v2zm-1 14v-1h2v-2h2v1h5v-1h2v2h1v1z"
      />
      <path fill="white" d="M3 10h1v3H3zm5 7h2v2H8zm4 0h1v2h-1z" />
    </svg>
  )
}

export function Flame({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 18" aria-hidden shapeRendering="crispEdges">
      <path fill="#ff732e" d="M7 0h2v2h2v2h1v3h1V5h1v2h1v7h-2v2h-2v1H5v-1H3v-2H1V8h2V5h1v3h1V6h1V4h1z" />
      <path fill="#ffc335" d="M7 7h2v2h2v2h1v4h-2v2H6v-2H4v-4h1V9h1v2h1z" />
      <path fill="#fff099" d="M7 12h2v2h1v2H6v-2h1z" />
    </svg>
  )
}
export function TrophyArt({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden shapeRendering="crispEdges">
      <path
        fill="#e48324"
        d="M5 4h22v2h4v9h-2v2h-4v-3h3V9h-2v6h-2v3h-3v2h-3v5h5v2h2v3H7v-3h2v-2h5v-5h-3v-2H8v-3H6V9H4v5h3v3H3v-2H1V6h4z"
      />
      <path fill="#ffcd3d" d="M5 3h22v3h-3v8h-2v3h-3v2h-3v7h-5v2h9v-2h-5v-7h-3v-2h-2v-2H8V6H5z" />
      <path fill="#fff1a6" d="M5 3h22v1H5zm4 3h2v6H9z" />
      <path fill="#fff7cf" d="M15 6h2v3h4v2h-2v4h-2v-2h-2v2h-2v-4h-2V9h4z" />
    </svg>
  )
}

export function Bolt() {
  return (
    <svg width="18" height="21" aria-hidden viewBox="0 0 14 18" shapeRendering="crispEdges">
      <path fill="#ffac25" d="M7 1h5v3h-2v3h4v2h-2v2h-2v2H8v2H6v2H3v-3h1v-3H0V9h1V7h2V5h2V3h2z" />
      <path fill="#ffdd59" d="M7 0h5v2h-2v2H9v2h4v2h-2v2H9v2H7v2H5v2H4v-4h1V9H1V7h2V5h2V3h2z" />
    </svg>
  )
}
export function PlayPixel() {
  return (
    <svg width="17" height="18" aria-hidden viewBox="0 0 16 16" shapeRendering="crispEdges">
      <path fill="currentColor" d="M2 1h3v1h2v2h3v1h2v2h2v2h-2v2h-2v1H7v2H5v1H2z" />
    </svg>
  )
}
