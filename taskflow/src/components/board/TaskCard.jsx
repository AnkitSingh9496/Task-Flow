import { useState } from 'react'
import { Draggable } from '@hello-pangea/dnd'
import { Calendar, Flag, Trash2, Edit2, MessageSquare } from 'lucide-react'
import Badge from '../ui/Badge'
import { formatDate, PRIORITY_COLORS, PRIORITY_LABELS } from '../../utils/helpers'
import styles from './TaskCard.module.css'

export default function TaskCard({ task, index, onEdit, onDelete }) {
  const [hovered, setHovered] = useState(false)
  const dueDate = formatDate(task.due_date)

  return (
    <Draggable draggableId={String(task.id)} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={[styles.card, snapshot.isDragging && styles.dragging].filter(Boolean).join(' ')}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          {/* Priority bar */}
          {task.priority && (
            <div className={styles.priorityBar} style={{ background: PRIORITY_COLORS[task.priority] }} />
          )}

          <div className={styles.body}>
            <div className={styles.topRow}>
              <h4 className={styles.title}>{task.title}</h4>
              {hovered && (
                <div className={styles.actions}>
                  <button className={styles.actionBtn} onClick={(e) => { e.stopPropagation(); onEdit(task) }} title="Edit"><Edit2 size={12} /></button>
                  <button className={`${styles.actionBtn} ${styles.deleteBtn}`} onClick={(e) => { e.stopPropagation(); onDelete(task) }} title="Delete"><Trash2 size={12} /></button>
                </div>
              )}
            </div>

            {task.description && (
              <p className={styles.desc}>{task.description}</p>
            )}

            <div className={styles.tags}>
              {task.tags?.map(tag => (
                <span key={tag} className={styles.tag}>{tag}</span>
              ))}
            </div>

            <div className={styles.footer}>
              <div className={styles.meta}>
                {task.priority && (
                  <div className={styles.priority} style={{ color: PRIORITY_COLORS[task.priority] }}>
                    <Flag size={11} />
                    <span>{PRIORITY_LABELS[task.priority]}</span>
                  </div>
                )}
                {dueDate && (
                  <div className={[styles.due, dueDate.overdue && styles.overdue, dueDate.urgent && styles.urgent].filter(Boolean).join(' ')}>
                    <Calendar size={11} />
                    <span>{dueDate.label}</span>
                  </div>
                )}
                {task.comment_count > 0 && (
                  <div className={styles.comments}>
                    <MessageSquare size={11} />
                    <span>{task.comment_count}</span>
                  </div>
                )}
              </div>
              {task.assignee_name && (
                <div className={styles.assignee} title={task.assignee_name}>
                  {task.assignee_name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Draggable>
  )
}
