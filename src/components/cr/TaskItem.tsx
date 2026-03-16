'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import type { CrTask } from '@/lib/types';
import styles from './TaskItem.module.css';

function TaskItem({ task }: { task: CrTask }) {
  const [done, setDone] = useState(task.status === 'done');

  return (
    <div className={cn(styles.item, done && styles.checked)}>
      <div
        className={cn(styles.checkbox, done && styles.checkboxChecked)}
        onClick={() => setDone(!done)}
      >
        {done && (
          <svg width="12" height="12" fill="none" stroke="#fff" strokeWidth="2.5"><polyline points="1.5 6 4.5 9 10.5 3" /></svg>
        )}
      </div>
      <div className={styles.body}>
        <div className={cn(styles.text, done && styles.textDone)}>{task.text}</div>
        <div className={styles.assignee}>
          <span className={styles.assigneeDot} style={{ background: task.assigneeColor }} />
          {task.assignee}
        </div>
      </div>
      <span className={cn(styles.priority, styles[task.priority])}>
        {task.priority === 'high' ? 'Haute' : task.priority === 'medium' ? 'Moyenne' : 'Basse'}
      </span>
      <span className={cn(styles.due, done && styles.dueDone)}>
        {done ? 'Fait' : task.dueDate}
      </span>
    </div>
  );
}

export function TaskList({ tasks }: { tasks: CrTask[] }) {
  return (
    <div className={styles.list}>
      {tasks.map((t) => (
        <TaskItem key={t.id} task={t} />
      ))}
    </div>
  );
}
