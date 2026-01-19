"use client";

import React, { useState, useEffect } from 'react';
import {
    collection,
    addDoc,
    updateDoc,
    doc,
    onSnapshot,
    query,
    orderBy,
    serverTimestamp,
    Timestamp
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { TaskList } from '@/components/tasks/TaskList';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import styles from './page.module.css';

interface Task {
    id: string;
    title: string;
    completed: boolean;
    assignee?: string;
    dueTime?: string;
    createdAt?: Timestamp;
}

export default function TasksPage() {
    const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);

    // Subscribe to Firestore updates
    useEffect(() => {
        if (!db) return;

        const q = query(collection(db, "tasks"), orderBy("createdAt", "desc"));
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const tasksData: Task[] = [];
            querySnapshot.forEach((doc) => {
                tasksData.push({ id: doc.id, ...doc.data() } as Task);
            });
            setTasks(tasksData);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching tasks:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const toggleTask = async (id: string) => {
        const task = tasks.find(t => t.id === id);
        if (!task) return;

        try {
            const taskRef = doc(db, "tasks", id);
            await updateDoc(taskRef, {
                completed: !task.completed
            });
        } catch (e) {
            console.error("Error updating task: ", e);
        }
    };

    const updateTask = async (id: string, updates: { title: string; assignee: string }) => {
        try {
            const taskRef = doc(db, "tasks", id);
            await updateDoc(taskRef, updates);
        } catch (e) {
            console.error("Error updating task details: ", e);
        }
    };

    const filteredTasks = tasks.filter(t => {
        if (filter === 'active') return !t.completed;
        if (filter === 'completed') return t.completed;
        return true;
    });

    const [newTask, setNewTask] = useState('');
    const [newAssignee, setNewAssignee] = useState('');
    const [isAdding, setIsAdding] = useState(false);

    const addTask = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTask.trim()) return;

        try {
            await addDoc(collection(db, "tasks"), {
                title: newTask,
                completed: false,
                assignee: newAssignee.trim() || 'Anyone',
                createdAt: serverTimestamp(),
                dueTime: 'TBD' // Default for now
            });

            setNewTask('');
            setNewAssignee('');
            setIsAdding(false);
        } catch (e) {
            console.error("Error adding task: ", e);
            alert("Failed to add task. Check console.");
        }
    };

    const generateShareBody = () => {
        const activeTasks = tasks.filter(t => !t.completed);
        if (activeTasks.length === 0) return "No active tasks in Family Sync!";

        return activeTasks.map(t =>
            `- ${t.title} ${t.assignee ? `(${t.assignee})` : ''}`
        ).join('\n');
    };

    const handleEmail = () => {
        const subject = encodeURIComponent("Family To-Do List");
        const body = encodeURIComponent(generateShareBody());
        window.location.href = `mailto:?subject=${subject}&body=${body}`;
    };

    const handleSMS = () => {
        const body = encodeURIComponent(generateShareBody());
        window.location.href = `sms:?&body=${body}`;
    };

    return (
        <div className="container">
            <div className={styles.header}>
                <div className={styles.titleGroup}>
                    <h1 className={styles.title}>All Tasks</h1>
                    <div className={styles.shareButtons}>
                        <Button variant="ghost" size="sm" onClick={handleEmail} title="Share via Email">
                            ✉️ Email
                        </Button>
                        <Button variant="ghost" size="sm" onClick={handleSMS} title="Share via SMS">
                            💬 SMS
                        </Button>
                    </div>
                </div>
                <div className={styles.controls}>
                    <div className={styles.tabs}>
                        <button
                            className={`${styles.tab} ${filter === 'all' ? styles.activeTab : ''}`}
                            onClick={() => setFilter('all')}
                        >
                            All
                        </button>
                        <button
                            className={`${styles.tab} ${filter === 'active' ? styles.activeTab : ''}`}
                            onClick={() => setFilter('active')}
                        >
                            Active
                        </button>
                        <button
                            className={`${styles.tab} ${filter === 'completed' ? styles.activeTab : ''}`}
                            onClick={() => setFilter('completed')}
                        >
                            Completed
                        </button>
                    </div>
                    <Button onClick={() => setIsAdding(!isAdding)}>
                        {isAdding ? 'Cancel' : '+ Add Task'}
                    </Button>
                </div>
            </div>

            <div className={styles.content}>
                {isAdding && (
                    <Card className={styles.inputCard} style={{ marginBottom: '1.5rem' }}>
                        <form onSubmit={addTask} className={styles.inputForm} style={{ display: 'flex', gap: '1rem' }}>
                            <Input
                                placeholder="Task title..."
                                value={newTask}
                                onChange={(e) => setNewTask(e.target.value)}
                                style={{ flex: 2 }}
                                autoFocus
                            />
                            <Input
                                placeholder="Assignee"
                                value={newAssignee}
                                onChange={(e) => setNewAssignee(e.target.value)}
                                style={{ flex: 1 }}
                            />
                            <Button type="submit" variant="secondary">Add</Button>
                        </form>
                    </Card>
                )}

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '2rem', opacity: 0.6 }}>Loading tasks...</div>
                ) : (
                    <TaskList
                        tasks={filteredTasks}
                        onToggleTask={toggleTask}
                        onUpdateTask={updateTask}
                    />
                )}
            </div>
        </div>
    );
}
