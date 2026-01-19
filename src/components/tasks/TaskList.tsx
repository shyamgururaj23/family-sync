import React from 'react';
import { TaskItem } from './TaskItem';
import styles from './TaskList.module.css';

interface Task {
    id: string;
    title: string;
    completed: boolean;
    assignee?: string;
    dueTime?: string;
    date?: string; // YYYY-MM-DD
}

interface TaskListProps {
    tasks: Task[];
    onToggleTask: (id: string) => void;
    onUpdateTask?: (id: string, updates: { title: string; assignee: string }) => void;
    onDeleteTask?: (id: string) => void;
    title?: string;
}

export const TaskList = ({ tasks, onToggleTask, onUpdateTask, onDeleteTask, title }: TaskListProps) => {
    if (tasks.length === 0) {
        return (
            <div className={styles.empty}>
                <p>No tasks found.</p>
            </div>
        );
    }

    return (
        <div className={styles.wrapper}>
            {title && <h2 className={styles.sectionTitle}>{title}</h2>}
            <div className={styles.list}>
                {tasks.map((task) => (
                    <TaskItem
                        key={task.id}
                        task={task}
                        onToggle={onToggleTask}
                        onUpdate={onUpdateTask}
                        onDelete={onDeleteTask}
                    />
                ))}
            </div>
        </div>
    );
};
