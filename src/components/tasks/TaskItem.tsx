import React, { useState, useRef, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import styles from './TaskItem.module.css';

interface Task {
    id: string;
    title: string;
    completed: boolean;
    assignee?: string;
    dueTime?: string;
}

interface TaskItemProps {
    task: Task;
    onToggle: (id: string) => void;
    onUpdate?: (id: string, updates: { title: string; assignee: string }) => void;
    onDelete?: (id: string) => void;
}

export const TaskItem = ({ task, onToggle, onUpdate, onDelete }: TaskItemProps) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editTitle, setEditTitle] = useState(task.title);
    const [editAssignee, setEditAssignee] = useState(task.assignee || '');
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isEditing && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isEditing]);

    const handleSave = () => {
        if (editTitle.trim() && onUpdate) {
            onUpdate(task.id, { title: editTitle.trim(), assignee: editAssignee.trim() });
        } else {
            // Revert if title is empty
            setEditTitle(task.title);
            setEditAssignee(task.assignee || '');
        }
        setIsEditing(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSave();
        } else if (e.key === 'Escape') {
            setEditTitle(task.title);
            setEditAssignee(task.assignee || '');
            setIsEditing(false);
        }
    };

    return (
        <Card className={`${styles.taskItem} ${task.completed ? styles.completed : ''}`}>
            <div className={styles.left}>
                <div
                    className={`${styles.checkbox} ${task.completed ? styles.checked : ''}`}
                    onClick={() => onToggle(task.id)}
                >
                    {task.completed && (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                        </svg>
                    )}
                </div>
                <div className={styles.content}>
                    {isEditing ? (
                        <div className={styles.editGroup}>
                            <Input
                                ref={inputRef}
                                value={editTitle}
                                onChange={(e) => setEditTitle(e.target.value)}
                                onKeyDown={handleKeyDown}
                                className={styles.editInput}
                                placeholder="Task title"
                            />
                            <Input
                                value={editAssignee}
                                onChange={(e) => setEditAssignee(e.target.value)}
                                onKeyDown={handleKeyDown}
                                className={styles.editAssignee}
                                placeholder="Assignee"
                            />
                            <button onClick={handleSave} className={styles.saveBtn}>Save</button>
                        </div>
                    ) : (
                        <>
                            <h3
                                className={styles.title}
                                onDoubleClick={() => {
                                    if (onUpdate) setIsEditing(true);
                                }}
                                title="Double-click to edit"
                            >
                                {task.title}
                            </h3>
                            <div className={styles.meta}>
                                {task.dueTime && <span className={styles.time}>{task.dueTime}</span>}
                                {task.assignee && (
                                    <span
                                        className={styles.assignee}
                                        onDoubleClick={(e) => {
                                            e.stopPropagation();
                                            if (onUpdate) setIsEditing(true);
                                        }}
                                        title="Double-click to edit"
                                    >
                                        • {task.assignee}
                                    </span>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>
            {onDelete && (
                <button
                    className={styles.deleteBtn}
                    onClick={(e) => {
                        e.stopPropagation();
                        onDelete(task.id);
                    }}
                    title="Delete task"
                >
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                </button>
            )}
        </Card>
    );
};
