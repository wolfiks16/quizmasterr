import type { Theme } from '../../../shared/types'
import { THEME_PRESETS, findMatchingPreset } from '../../../shared/themes'
import { useEditorStore } from '../../store/editorStore'
import Modal from '../Modal'

interface ThemeSettingsProps {
  open: boolean
  onClose: () => void
  theme: Theme
}

const FONT_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'Inter', label: 'Inter (по умолчанию)' },
  { value: '"Bebas Neue", Impact, sans-serif', label: 'Bebas Neue (заголовочный)' },
  { value: 'Georgia, "Times New Roman", serif', label: 'Georgia (серифный)' },
  { value: '"Courier New", monospace', label: 'Courier (моноширинный)' }
]

export default function ThemeSettings({ open, onClose, theme }: ThemeSettingsProps): JSX.Element {
  const { applyTheme, updateTheme } = useEditorStore()
  const matchingPreset = findMatchingPreset(theme)

  return (
    <Modal open={open} onClose={onClose} title="Тема квиза" widthClass="max-w-2xl">
      <div className="flex flex-col gap-6">
        <div>
          <div className="mb-2 text-xs uppercase tracking-widest text-neutral-500">Пресет</div>
          <div className="grid grid-cols-3 gap-3">
            {THEME_PRESETS.map((preset) => {
              const active = matchingPreset?.id === preset.id
              return (
                <button
                  key={preset.id}
                  onClick={() => applyTheme(preset.theme)}
                  className={`flex flex-col items-stretch rounded-xl border p-3 text-left transition ${
                    active
                      ? 'border-sand-400 ring-2 ring-sand-400/40'
                      : 'border-neutral-800 hover:border-neutral-700'
                  }`}
                >
                  <div
                    className="mb-2 flex h-20 items-center justify-center rounded-md text-2xl"
                    style={{
                      background: preset.theme.bgColor,
                      color: preset.theme.textColor,
                      fontFamily: preset.theme.fontFamily
                    }}
                  >
                    <span style={{ color: preset.theme.accentColor }}>Q</span>uiz
                  </div>
                  <div className="text-sm font-medium text-neutral-100">{preset.name}</div>
                  <div className="flex gap-1 pt-1">
                    <Dot color={preset.theme.bgColor} />
                    <Dot color={preset.theme.accentColor} />
                    <Dot color={preset.theme.textColor} />
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <div className="mb-2 text-xs uppercase tracking-widest text-neutral-500">
            Кастомные цвета
          </div>
          <div className="grid grid-cols-3 gap-3">
            <ColorField
              label="Фон"
              value={theme.bgColor}
              onChange={(v) => updateTheme({ bgColor: v })}
            />
            <ColorField
              label="Акцент"
              value={theme.accentColor}
              onChange={(v) => updateTheme({ accentColor: v })}
            />
            <ColorField
              label="Текст"
              value={theme.textColor}
              onChange={(v) => updateTheme({ textColor: v })}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="mb-1.5 text-xs uppercase tracking-widest text-neutral-500">Шрифт</div>
            <select
              value={theme.fontFamily}
              onChange={(e) => updateTheme({ fontFamily: e.target.value })}
              className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm outline-none transition focus:border-sand-400"
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
              {!FONT_OPTIONS.some((f) => f.value === theme.fontFamily) && (
                <option value={theme.fontFamily}>{theme.fontFamily} (кастомный)</option>
              )}
            </select>
          </div>

          <div>
            <div className="mb-1.5 text-xs uppercase tracking-widest text-neutral-500">
              Декорации
            </div>
            <select
              value={theme.decorations ?? 'circles'}
              onChange={(e) =>
                updateTheme({ decorations: e.target.value as 'circles' | 'none' })
              }
              className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm outline-none transition focus:border-sand-400"
            >
              <option value="circles">Круги</option>
              <option value="none">Без декораций</option>
            </select>
          </div>
        </div>

        <div>
          <div className="mb-2 text-xs uppercase tracking-widest text-neutral-500">Превью</div>
          <div
            className="flex h-32 items-center justify-center rounded-xl"
            style={{
              background: theme.bgColor,
              color: theme.textColor,
              fontFamily: theme.fontFamily
            }}
          >
            <div className="text-center">
              <div className="text-3xl font-bold" style={{ color: theme.accentColor }}>
                Сейчас вопрос
              </div>
              <div className="mt-1 text-sm opacity-70">Превью темы на проекторе</div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  )
}

interface ColorFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
}

function ColorField({ label, value, onChange }: ColorFieldProps): JSX.Element {
  return (
    <div>
      <div className="mb-1.5 text-xs uppercase tracking-widest text-neutral-500">{label}</div>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 w-12 cursor-pointer rounded-lg border border-neutral-800 bg-neutral-900"
        />
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 font-mono text-sm outline-none transition focus:border-sand-400"
        />
      </div>
    </div>
  )
}

function Dot({ color }: { color: string }): JSX.Element {
  return (
    <span
      className="inline-block h-3 w-3 rounded-full border border-neutral-700"
      style={{ background: color }}
    />
  )
}
