import { ClipboardPaste, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { Team } from '../../../shared/types'
import { useEditorStore } from '../../store/editorStore'
import Modal from '../Modal'

const PALETTE = [
  '#f97316',
  '#facc15',
  '#22c55e',
  '#06b6d4',
  '#6366f1',
  '#ec4899',
  '#ef4444',
  '#a855f7'
]

interface TeamsManagerProps {
  open: boolean
  onClose: () => void
  teams: Team[]
}

export default function TeamsManager({ open, onClose, teams }: TeamsManagerProps): JSX.Element {
  const { addTeam, addTeamsBulk, renameTeam, setTeamColor, deleteTeam } = useEditorStore()
  const [newName, setNewName] = useState('')
  const [bulkOpen, setBulkOpen] = useState(false)
  const [bulkText, setBulkText] = useState('')

  const handleAdd = (): void => {
    if (!newName.trim()) return
    addTeam(newName)
    setNewName('')
  }

  const handleBulk = (): void => {
    const names = bulkText
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean)
    if (names.length === 0) return
    addTeamsBulk(names)
    setBulkText('')
    setBulkOpen(false)
  }

  return (
    <Modal open={open} onClose={onClose} title="Команды" widthClass="max-w-xl">
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAdd()
            }}
            placeholder="Название команды и Enter"
            className="flex-1 rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm outline-none transition focus:border-sand-400"
          />
          <button
            onClick={handleAdd}
            className="rounded-lg bg-sand-400 px-4 py-2 text-sm font-medium text-neutral-900 transition hover:bg-sand-300"
          >
            Добавить
          </button>
          <button
            onClick={() => setBulkOpen((v) => !v)}
            title="Вставить список — по одной команде на строку"
            className="grid h-9 w-9 place-items-center rounded-lg border border-neutral-700 text-neutral-300 transition hover:bg-neutral-800"
            aria-label="Импорт списка"
          >
            <ClipboardPaste size={14} />
          </button>
        </div>

        {bulkOpen && (
          <div className="rounded-lg border border-neutral-800 bg-neutral-950 p-3">
            <div className="mb-2 text-xs text-neutral-400">
              По одной команде на строку. Уже существующие имена не дедуплицируются.
            </div>
            <textarea
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              rows={5}
              placeholder={'Команда 1\nКоманда 2\nКоманда 3'}
              className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm outline-none transition focus:border-sand-400"
            />
            <div className="mt-2 flex justify-end gap-2">
              <button
                onClick={() => {
                  setBulkText('')
                  setBulkOpen(false)
                }}
                className="rounded-lg border border-neutral-700 px-3 py-1.5 text-sm text-neutral-300 transition hover:bg-neutral-800"
              >
                Отмена
              </button>
              <button
                onClick={handleBulk}
                className="rounded-lg bg-sand-400 px-3 py-1.5 text-sm font-medium text-neutral-900 transition hover:bg-sand-300"
              >
                Импортировать
              </button>
            </div>
          </div>
        )}

        {teams.length === 0 ? (
          <div className="rounded-lg border border-dashed border-neutral-800 px-4 py-8 text-center text-sm text-neutral-500">
            Пока нет ни одной команды. Команды можно добавить и прямо в режиме ведения.
          </div>
        ) : (
          <ul className="flex max-h-[50vh] flex-col gap-2 overflow-y-auto pr-1">
            {teams.map((team) => (
              <li
                key={team.id}
                className="flex items-center gap-3 rounded-lg border border-neutral-800 bg-neutral-950/50 px-3 py-2"
              >
                <ColorSwatch
                  color={team.color}
                  onPick={(c) => setTeamColor(team.id, c)}
                />
                <input
                  value={team.name}
                  onChange={(e) => renameTeam(team.id, e.target.value)}
                  className="flex-1 bg-transparent text-sm text-neutral-100 outline-none"
                />
                <button
                  onClick={() => {
                    if (confirm(`Удалить команду «${team.name}»? Очки будут потеряны.`)) {
                      deleteTeam(team.id)
                    }
                  }}
                  className="grid h-8 w-8 place-items-center rounded-md border border-neutral-800 text-neutral-500 transition hover:border-red-700/60 hover:bg-red-900/20 hover:text-red-200"
                  aria-label="Удалить команду"
                >
                  <Trash2 size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  )
}

interface ColorSwatchProps {
  color?: string
  onPick: (color: string) => void
}

function ColorSwatch({ color, onPick }: ColorSwatchProps): JSX.Element {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="h-6 w-6 rounded-full border border-neutral-700"
        style={{ background: color ?? '#525252' }}
        aria-label="Цвет команды"
      />
      {open && (
        <div className="absolute left-0 top-8 z-10 flex flex-wrap gap-1 rounded-lg border border-neutral-700 bg-neutral-900 p-2 shadow-xl">
          {PALETTE.map((p) => (
            <button
              key={p}
              onClick={() => {
                onPick(p)
                setOpen(false)
              }}
              className={`h-6 w-6 rounded-full border ${
                color === p ? 'border-white' : 'border-neutral-700'
              }`}
              style={{ background: p }}
              aria-label={`Выбрать ${p}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
