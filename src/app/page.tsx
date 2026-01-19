"use client";

import { format } from 'date-fns';
import { Calendar } from '@/components/calendar/Calendar';
import React, { useState, useEffect } from 'react';
import { TaskList } from '@/components/tasks/TaskList';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { getCoordinates, getWeather } from '@/lib/weatherUtils';
import { SortableWidget } from '@/components/ui/SortableWidget';
import styles from './page.module.css';
import {
    collection,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    onSnapshot,
    query,
    orderBy,
    serverTimestamp
} from 'firebase/firestore';
import { db } from '@/lib/firebase';

import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent,
    DragOverEvent,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';

import { useRouter } from 'next/navigation';
import { useAuth } from "@/components/auth/AuthProvider";

export default function Home() {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) {
            router.push('/login');
        }
    }, [user, loading, router]);

    const [selectedDate, setSelectedDate] = useState(new Date());

    // Initialize with some dummy data for today/tomorrow
    // Initialize with real data from Firestore
    const [tasks, setTasks] = useState<any[]>([]);

    // Subscribe to Firestore updates
    useEffect(() => {
        if (!db || !user) return; // Only fetch if user is logged in

        const q = query(collection(db, "tasks"), orderBy("createdAt", "desc"));

        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const tasksData: any[] = [];
            querySnapshot.forEach((doc) => {
                tasksData.push({ id: doc.id, ...doc.data() });
            });
            setTasks(tasksData);
        }, (error) => {
            console.error("Error fetching tasks:", error);
        });

        return () => unsubscribe();
    }, []);

    const [newTask, setNewTask] = useState('');
    const [newAssignee, setNewAssignee] = useState('');

    // Weather State
    const [city, setCity] = useState('33327');
    const [inputCity, setInputCity] = useState('33327');
    const [weather, setWeather] = useState({ temp: 72, condition: 'Sunny' });
    const [isEditingCity, setIsEditingCity] = useState(false);
    const [isLoadingWeather, setIsLoadingWeather] = useState(false);
    const [weatherError, setWeatherError] = useState('');

    // Widget State
    const [widgets, setWidgets] = useState<{
        main: string[];
        sidebar: string[];
    }>({
        main: ['task-input', 'tasks-today', 'tasks-completed'],
        sidebar: ['calendar', 'weather'],
    });

    const [isMounted, setIsMounted] = useState(false);

    // Persistence
    useEffect(() => {
        setIsMounted(true);
        const saved = localStorage.getItem('family-sync-widgets');
        if (saved) {
            try {
                setWidgets(JSON.parse(saved));
            } catch (e) {
                console.error('Failed to parse widgets', e);
            }
        }
    }, []);

    useEffect(() => {
        if (isMounted) {
            localStorage.setItem('family-sync-widgets', JSON.stringify(widgets));
        }
    }, [widgets, isMounted]);

    // Sensors for Drag and Drop
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    // Fetch Weather Effect
    useEffect(() => {
        const fetchWeather = async () => {
            setIsLoadingWeather(true);
            setWeatherError('');
            try {
                const coords = await getCoordinates(city);
                const weatherData = await getWeather(coords.lat, coords.long);
                setWeather(weatherData);
                if (coords.name) {
                    setCity(coords.name);
                    setInputCity(coords.name);
                }
            } catch (err) {
                setWeatherError('Could not find city');
            } finally {
                setIsLoadingWeather(false);
            }
        };

        fetchWeather();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [city]);

    const handleCitySave = () => {
        if (!inputCity.trim()) {
            setInputCity(city);
        } else {
            setCity(inputCity.trim());
        }
        setIsEditingCity(false);
    };

    const selectedDateString = format(selectedDate, 'yyyy-MM-dd');

    // Filter tasks for the selected date
    // Note: Older tasks might not have a 'date' field. We can either show them on 'today' or leave them out.
    // For now, let's only show tasks that match the date string.
    const dayTasks = tasks.filter(t => t.date === selectedDateString);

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

    const deleteTask = async (id: string) => {
        try {
            const taskRef = doc(db, "tasks", id);
            await deleteDoc(taskRef);
        } catch (e) {
            console.error("Error deleting task: ", e);
        }
    };

    const addTask = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTask.trim()) return;

        try {
            await addDoc(collection(db, "tasks"), {
                title: newTask,
                completed: false,
                assignee: newAssignee.trim() || 'Anyone',
                date: selectedDateString,
                createdAt: serverTimestamp(),
                dueTime: 'TBD'
            });

            setNewTask('');
            setNewAssignee('');
        } catch (e) {
            console.error("Error adding task: ", e);
            alert("Failed to add task");
        }
    };

    const findContainer = (id: string) => {
        if (id in widgets) return id as keyof typeof widgets;
        return Object.keys(widgets).find(key =>
            widgets[key as keyof typeof widgets].includes(id)
        ) as keyof typeof widgets | undefined;
    };

    function handleDragOver(event: DragOverEvent) {
        const { active, over } = event;
        if (!over) return;

        const activeId = active.id as string;
        const overId = over.id as string;

        const activeContainer = findContainer(activeId);
        const overContainer = findContainer(overId);

        if (!activeContainer || !overContainer || activeContainer === overContainer) {
            return;
        }

        setWidgets((prev) => {
            const activeItems = prev[activeContainer];
            const overItems = prev[overContainer];

            const activeIndex = activeItems.indexOf(activeId);
            const overIndex = overItems.indexOf(overId);

            let newIndex;
            if (overId in prev) {
                newIndex = overItems.length + 1;
            } else {
                const isBelowLastItem =
                    over &&
                    overIndex === overItems.length - 1;

                const modifier = isBelowLastItem ? 1 : 0;
                newIndex = overIndex >= 0 ? overIndex + modifier : overItems.length + 1;
            }

            return {
                ...prev,
                [activeContainer]: [
                    ...prev[activeContainer].filter((item) => item !== activeId),
                ],
                [overContainer]: [
                    ...prev[overContainer].slice(0, newIndex),
                    prev[activeContainer][activeIndex],
                    ...prev[overContainer].slice(newIndex, prev[overContainer].length),
                ],
            };
        });
    }

    function handleDragEnd(event: DragEndEvent) {
        const { active, over } = event;
        const activeId = active.id as string;
        const overId = over?.id as string;

        const activeContainer = findContainer(activeId);
        const overContainer = findContainer(overId);

        if (
            activeContainer &&
            overContainer &&
            activeContainer === overContainer
        ) {
            const activeIndex = widgets[activeContainer].indexOf(activeId);
            const overIndex = widgets[overContainer].indexOf(overId);

            if (activeIndex !== overIndex) {
                setWidgets((prev) => ({
                    ...prev,
                    [activeContainer]: arrayMove(prev[activeContainer], activeIndex, overIndex),
                }));
            }
        }
    }

    const renderWidget = (id: string) => {
        switch (id) {
            case 'task-input':
                return (
                    <SortableWidget key={id} id={id} className={styles.inputCard}>
                        <Card>
                            <form onSubmit={addTask} className={styles.inputForm}>
                                <Input
                                    placeholder={`Add task for ${format(selectedDate, 'MMM d')}...`}
                                    value={newTask}
                                    onChange={(e) => setNewTask(e.target.value)}
                                    style={{ flex: 2 }}
                                />
                                <Select
                                    options={[
                                        { value: '', label: 'Assignee (Optional)' },
                                        { value: 'Shyam', label: 'Shyam' },
                                        { value: 'Pari', label: 'Pari' },
                                        { value: 'Samana', label: 'Samana' },
                                        { value: 'Adi', label: 'Adi' },
                                        { value: 'Pranu', label: 'Pranu' },
                                    ]}
                                    value={newAssignee}
                                    onChange={(e) => setNewAssignee(e.target.value)}
                                    style={{ flex: 1 }}
                                />
                                <Button type="submit" variant="secondary">Add</Button>
                            </form>
                        </Card>
                    </SortableWidget>
                );
            case 'tasks-today':
                return (
                    <SortableWidget key={id} id={id}>
                        <TaskList
                            title={`Tasks for ${format(selectedDate, 'MMMM do')}`}
                            tasks={dayTasks.filter(t => !t.completed)}
                            onToggleTask={toggleTask}
                            onUpdateTask={updateTask}
                            onDeleteTask={deleteTask}
                        />
                    </SortableWidget>
                );
            case 'tasks-completed':
                return (
                    <SortableWidget key={id} id={id}>
                        <TaskList
                            title="Completed"
                            tasks={dayTasks.filter(t => t.completed)}
                            onToggleTask={toggleTask}
                            onUpdateTask={updateTask}
                            onDeleteTask={deleteTask}
                        />
                    </SortableWidget>
                );
            case 'calendar':
                return (
                    <SortableWidget key={id} id={id} className={styles.calendarCard}>
                        <Calendar
                            selectedDate={selectedDate}
                            onSelectDate={setSelectedDate}
                        />
                    </SortableWidget>
                );
            case 'weather':
                return (
                    <SortableWidget key={id} id={id} className={styles.weatherCard}>
                        <Card glass>
                            {isLoadingWeather ? (
                                <div className={styles.weatherLoading}>Loading...</div>
                            ) : weatherError ? (
                                <div className={styles.weatherContent}>
                                    <div className={styles.weatherHeader}>
                                        <span
                                            className={styles.city}
                                            onClick={() => {
                                                setInputCity(city);
                                                setIsEditingCity(true);
                                            }}
                                            title="Click to fix city name"
                                        >
                                            {city} ⚠️
                                        </span>
                                    </div>
                                    <div className={styles.weatherError}>{weatherError}</div>
                                </div>
                            ) : (
                                <>
                                    <div className={styles.weatherHeader}>
                                        <h3>Weather</h3>
                                        {isEditingCity ? (
                                            <Input
                                                value={inputCity}
                                                onChange={(e) => setInputCity(e.target.value)}
                                                onBlur={handleCitySave}
                                                onKeyDown={(e) => e.key === 'Enter' && handleCitySave()}
                                                autoFocus
                                                className={styles.cityInput}
                                            />
                                        ) : (
                                            <span
                                                className={styles.city}
                                                onClick={() => {
                                                    setInputCity(city);
                                                    setIsEditingCity(true);
                                                }}
                                                title="Click to change city"
                                            >
                                                {city} ✏️
                                            </span>
                                        )}
                                    </div>
                                    <div className={styles.weatherInfo}>
                                        <span className={styles.temp}>{weather.temp}°F</span>
                                        <span className={styles.condition}>{weather.condition}</span>
                                    </div>
                                </>
                            )}

                            {isEditingCity && weatherError && (
                                <div className={styles.weatherHeader} style={{ marginTop: '0.5rem' }}>
                                    <Input
                                        value={inputCity}
                                        onChange={(e) => setInputCity(e.target.value)}
                                        onBlur={handleCitySave}
                                        onKeyDown={(e) => e.key === 'Enter' && handleCitySave()}
                                        autoFocus
                                        className={styles.cityInput}
                                    />
                                </div>
                            )}
                        </Card>
                    </SortableWidget>
                );
            default:
                return null;
        }
    };

    if (!isMounted) return null; // Avoid hydration mismatch

    return (
        <div className="container">
            <header className={styles.header}>
                <div>
                    <h1 className={styles.title}>
                        Welcome back, {user?.displayName?.split(' ')[0] || user?.email?.split('@')[0] || 'Family'}!
                    </h1>
                    <p className={styles.date}>
                        {format(selectedDate, 'EEEE, MMMM do, yyyy')}
                    </p>
                </div>
                <Button onClick={() => router.push('/schedule')}>+ New Event</Button>
            </header>

            <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragOver={handleDragOver}
                onDragEnd={handleDragEnd}
            >
                <div className={styles.grid}>
                    <div className={styles.mainContent}>
                        <SortableContext
                            id="main"
                            items={widgets.main}
                            strategy={verticalListSortingStrategy}
                        >
                            <div className={styles.eventList}>
                                {widgets.main.map(renderWidget)}
                            </div>
                        </SortableContext>
                    </div>

                    <aside className={styles.sidebar}>
                        <SortableContext
                            id="sidebar"
                            items={widgets.sidebar}
                            strategy={verticalListSortingStrategy}
                        >
                            <div className={styles.eventList}>
                                {widgets.sidebar.map(renderWidget)}
                            </div>
                        </SortableContext>
                    </aside>
                </div>
            </DndContext>
        </div>
    );
}
