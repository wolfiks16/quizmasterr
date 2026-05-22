import { ArrowLeft, FolderOpen, Info } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { AppInfo } from '../../shared/types'
import { useSettingsStore } from '../store/settingsStore'
import { useUiStore } from '../store/uiStore'

const HOTKEYS: Array<{ keys: string; label: string }> = [
  { keys: '→ / Space', label: 'Следующий слайд' },
  { keys: '←', label: 'Предыдущий слайд' },
  { keys: 'T', label: 'Старт / пауза таймера' },
  { keys: 'R', label: 'Сброс таймера' },
  { keys: 'M', label: 'Play / pause медиа на проекторе' },
  { keys: 'L', label: 'Общий лидерборд на проектор (циклирует страницы)' },
  { keys: 'F', label: 'Финал / победитель на проектор' },
  { keys: 'S', label: 'Открыть / закрыть табло счёта' },
  { keys: 'Esc', label: 'Закрыть проектор / модалку' }
]

export default function Settings(): JSX.Element {
  const backToLibrary = useUiStore((s) => s.backToLibrary)
  const settings = useSettingsStore((s) => s.settings)
  const loaded = useSettingsStore((s) => s.loaded)
  const load = useSettingsStore((s) => s.load)
  const update = useSettingsStore((s) => s.update)
  const [info, setInfo] = useState<AppInfo | null>(null)

  useEffect(() => {
    void load()
    void window.api.app.info().then(setInfo)
  }, [load])

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center gap-3 border-b border-neutral-800 bg-neutral-900/60 px-8 py-4">
        <button
          onClick={backToLibrary}
          className="flex items-center gap-2 rounded-lg border border-neutral-700 px-3 py-1.5 text-sm text-neutral-200 transition hover:bg-neutral-800"
        >
          <ArrowLeft size={14} /> Библиотека
        </button>
        <h1 className="font-display text-3xl tracking-wide">Настройки</h1>
      </header>

      <main className="flex flex-1 flex-col gap-8 p-8">
        <Section title="Поведение">
          <ToggleRow
            label="Открывать проектор автоматически"
            hint="При запуске режима ведения проектор откроется сам, если есть второй монитор."
            checked={settings.autoOpenProjector}
            disabled={!loaded}
            onChange={(checked) => void update({ autoOpenProjector: checked })}
          />
          <ToggleRow
            label="Восстанавливать прошлую сессию без подтверждения"
            hint="При входе в Host сразу подгружать незавершённую сессию, не спрашивая «начать заново или продолжить»."
            checked={settings.autoRestoreSession}
            disabled={!loaded}
            onChange={(checked) => void update({ autoRestoreSession: checked })}
          />
        </Section>

        <Section title="Хранение данных">
          <div className="flex items-center justify-between gap-4 rounded-lg border border-neutral-800 bg-neutral-900/40 px-4 py-3">
            <div className="min-w-0">
              <div className="text-sm text-neutral-200">Папка с квизами и сессиями</div>
              <div className="mt-0.5 truncate font-mono text-xs text-neutral-500">
                {info?.dataDir ?? '…'}
              </div>
            </div>
            <button
              onClick={() => info && void window.api.shell.openPath(info.dataDir)}
              disabled={!info}
              className="flex shrink-0 items-center gap-2 rounded-lg border border-neutral-700 px-3 py-1.5 text-sm text-neutral-200 transition hover:enabled:bg-neutral-800 disabled:opacity-40"
            >
              <FolderOpen size={14} /> Открыть в проводнике
            </button>
          </div>
          <p className="px-1 text-xs text-neutral-500">
            Внутри лежат подпапки <code className="text-neutral-300">quizzes/</code>,{' '}
            <code className="text-neutral-300">sessions/</code>, файл{' '}
            <code className="text-neutral-300">settings.json</code>. Можно копировать
            целиком для бэкапа.
          </p>
        </Section>

        <Section title="Горячие клавиши (режим ведения)">
          <ul className="divide-y divide-neutral-800 overflow-hidden rounded-lg border border-neutral-800 bg-neutral-900/40">
            {HOTKEYS.map((row) => (
              <li key={row.keys} className="flex items-center justify-between px-4 py-2.5">
                <span className="text-sm text-neutral-200">{row.label}</span>
                <kbd className="rounded-md border border-neutral-700 bg-neutral-950 px-2 py-1 font-mono text-xs text-neutral-300">
                  {row.keys}
                </kbd>
              </li>
            ))}
          </ul>
          <p className="px-1 text-xs text-neutral-500">
            Хоткеи срабатывают, когда фокус не в поле ввода. Раскладка нечувствительна —
            кириллические T, R, M, L, F, S тоже работают.
          </p>
        </Section>

        <Section title="О программе">
          <div className="rounded-lg border border-neutral-800 bg-neutral-900/40 px-4 py-3">
            <div className="flex items-start gap-3">
              <Info size={16} className="mt-0.5 shrink-0 text-neutral-500" />
              <div className="min-w-0 text-sm">
                <div className="text-neutral-200">QuizMaster {info?.version ?? '…'}</div>
                <div className="mt-1 text-xs text-neutral-500">
                  Electron {info?.electronVersion ?? '…'} · {info?.platform ?? '…'}
                </div>
                <div className="mt-2 text-xs text-neutral-500">
                  Офлайн-инструмент для проведения квизов. Все данные хранятся локально.
                </div>
              </div>
            </div>
          </div>
        </Section>
      </main>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }): JSX.Element {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-3">
      <h2 className="text-xs uppercase tracking-widest text-neutral-500">{title}</h2>
      <div className="flex flex-col gap-2">{children}</div>
    </section>
  )
}

function ToggleRow({
  label,
  hint,
  checked,
  disabled,
  onChange
}: {
  label: string
  hint: string
  checked: boolean
  disabled?: boolean
  onChange: (checked: boolean) => void
}): JSX.Element {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-neutral-800 bg-neutral-900/40 px-4 py-3 transition hover:border-neutral-700">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 accent-sand-400"
      />
      <div>
        <div className="text-sm text-neutral-200">{label}</div>
        <div className="mt-0.5 text-xs text-neutral-500">{hint}</div>
      </div>
    </label>
  )
}
