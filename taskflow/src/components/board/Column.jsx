import { useState } from 'react'
import { Droppable } from '@hello-pangea/dnd'
import { Plus, MoreHorizontal } from 'lucide-react'
import TaskCard from './TaskCard'
import { COLUMN_CONFIG } from '../../utils/helpers'
import styles from './Column.module.css'

export default function Column({ column, tasks, onAddTask, onEditTask, onDeleteTask }) {
  const config = COLUMN_CONFIG[column]
  const [isDragOver, setIsDragOver] = useState(false)

  return (
    <div className={styles.column}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.dot} style={{ background: config.color }} />
          <h3 className={styles.title}>{config.label}</h3>
          <span className={styles.count} style={{ background: config.bg, color: config.color, border: `1px solid ${config.border}` }}>
            {tasks.length}
          </span>
        </div>
        <button className={styles.addBtn} onClick={() => onAddTask(column)} title={`Add task to ${config.label}`}>
          <Plus size={15} />
        </button>
      </div>

      <Droppable droppableId={column}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={[styles.list, snapshot.isDraggingOver && styles.dragOver].join(' ')}
            style={snapshot.isDraggingOver ? { '--column-color': config.color } : {}}
          >
            {tasks.map((task, index) => (
              <TaskCard
                key={task.id}
                task={task}
                index={index}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
              />
            ))}
            {provided.placeholder}
            {tasks.length === 0 && !snapshot.isDraggingOver && (
              <div className={styles.empty}>
                <span>No tasks yet</span>
              </div>
            )}
          </div>
        )}
      </Droppable>

      <button className={styles.footerAdd} onClick={() => onAddTask(column)} style={{ '--col-color': config.color }}>
        <Plus size={13} />
        <span>Add task</span>
      </button>
    </div>
  )
}
