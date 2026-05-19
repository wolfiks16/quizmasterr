import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { ChevronDown, ChevronRight, GripVertical, Plus } from 'lucide-react'
import { useState } from 'react'
import type { Question, Round } from '../../../shared/types'
import { useEditorStore } from '../../store/editorStore'

interface RoundListProps {
  rounds: Round[]
}

export default function RoundList({ rounds }: RoundListProps): JSX.Element {
  const { addRound, reorderRounds } = useEditorStore()
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleDragEnd = (event: DragEndEvent): void => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const fromIndex = rounds.findIndex((r) => r.id === active.id)
    const toIndex = rounds.findIndex((r) => r.id === over.id)
    if (fromIndex < 0 || toIndex < 0) return
    const newOrder = arrayMove(rounds, fromIndex, toIndex)
    // Translate via reorder mutation in the store.
    reorderRounds(fromIndex, toIndex)
    // Touch newOrder to silence the unused-var lint; the value is unused
    // because the store re-derives positions, but DnD code reads better this way.
    void newOrder
  }

  return (
    <div className="flex flex-col gap-2">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={rounds.map((r) => r.id)} strategy={verticalListSortingStrategy}>
          {rounds.map((round) => (
            <SortableRound key={round.id} round={round} />
          ))}
        </SortableContext>
      </DndContext>

      <button
        onClick={addRound}
        className="mt-2 flex items-center justify-center gap-2 rounded-lg border border-dashed border-neutral-700 px-3 py-3 text-sm text-neutral-400 transition hover:border-sand-400 hover:bg-sand-400/5 hover:text-sand-300"
      >
        <Plus size={16} /> Добавить раунд
      </button>
    </div>
  )
}

function SortableRound({ round }: { round: Round }): JSX.Element {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: round.id
  })
  const {
    selectedRoundId,
    selectedQuestionId,
    selectRound,
    selectQuestion,
    addQuestion
  } = useEditorStore()
  const [expanded, setExpanded] = useState(true)

  const isActive = selectedRoundId === round.id && selectedQuestionId === null

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1
  }

  return (
    <div ref={setNodeRef} style={style} className="rounded-lg border border-neutral-800 bg-neutral-900/40">
      <div
        className={`flex items-center gap-1 rounded-t-lg ${
          isActive ? 'bg-sand-400/10' : ''
        }`}
      >
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab px-2 py-2 text-neutral-500 hover:text-neutral-300 active:cursor-grabbing"
          aria-label="Перетащить"
        >
          <GripVertical size={14} />
        </button>
        <button
          onClick={() => setExpanded((v) => !v)}
          className="grid h-6 w-6 place-items-center rounded text-neutral-500 hover:text-neutral-200"
          aria-label={expanded ? 'Свернуть' : 'Развернуть'}
        >
          {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </button>
        <button
          onClick={() => selectRound(round.id)}
          className={`flex-1 truncate py-2 pr-3 text-left text-sm ${
            isActive ? 'text-sand-200' : 'text-neutral-200 hover:text-white'
          }`}
        >
          <span className="text-neutral-500">Р{round.num}</span>{' '}
          {round.emoji && <span className="mr-1">{round.emoji}</span>}
          {round.title || <span className="italic text-neutral-500">без названия</span>}
        </button>
      </div>

      {expanded && (
        <div className="border-t border-neutral-800 px-2 py-2">
          {round.questions.length === 0 && (
            <div className="px-2 py-1 text-xs text-neutral-500">Вопросов пока нет</div>
          )}
          <ul>
            {round.questions.map((q, i) => (
              <li key={q.id}>
                <button
                  onClick={() => selectQuestion(round.id, q.id)}
                  className={`flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm transition ${
                    selectedQuestionId === q.id
                      ? 'bg-sand-400/10 text-sand-200'
                      : 'text-neutral-300 hover:bg-neutral-800/60'
                  }`}
                >
                  <span className="w-5 text-right text-xs text-neutral-500">{i + 1}.</span>
                  <span className="flex-1 truncate">
                    {q.text || <span className="italic text-neutral-500">{questionLabel(q)}</span>}
                  </span>
                  <span className="rounded bg-neutral-800 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-neutral-400">
                    {q.type}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <button
            onClick={() => addQuestion(round.id, 'abcd')}
            className="mt-1 flex w-full items-center gap-2 rounded px-2 py-1.5 text-sm text-neutral-500 transition hover:bg-neutral-800/60 hover:text-sand-300"
          >
            <Plus size={14} /> Добавить вопрос
          </button>
        </div>
      )}
    </div>
  )
}

function questionLabel(q: Question): string {
  switch (q.type) {
    case 'abcd':
      return 'ABCD-вопрос'
    case 'open':
      return 'Открытый вопрос'
    case 'media':
      return 'Медиа-вопрос'
    case 'placeholder':
      return 'Плейсхолдер'
  }
}
