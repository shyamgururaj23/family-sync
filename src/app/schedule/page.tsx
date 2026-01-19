"use client";

import React, { useState, useEffect } from 'react';
import {
    collection,
    addDoc,
    onSnapshot,
    query,
    orderBy,
    serverTimestamp,
    Timestamp
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import styles from './page.module.css';
import Navbar from '@/components/layout/Navbar'; // Added
import { format, parseISO, isSameDay } from 'date-fns'; // Added
import { useAuth } from "@/components/auth/AuthProvider"; // Added
import { useRouter } from 'next/navigation'; // Added

interface ScheduleEvent {
    id: string;
    title: string;
    time: string;
    type: 'transport' | 'activity' | 'lesson' | 'meal' | 'other';
    duration?: string;
    createdAt?: Timestamp;
}

export default function SchedulePage() {
    const { user, loading: authLoading } = useAuth(); // Modified: Renamed loading to authLoading to avoid conflict
    const router = useRouter(); // Added

    const [events, setEvents] = useState<ScheduleEvent[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);

    // Form state
    const [title, setTitle] = useState('');
    const [time, setTime] = useState('');
    const [type, setType] = useState('activity');
    const [duration, setDuration] = useState('');

    // Auth Protection
    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
        }
    }, [user, authLoading, router]);

    useEffect(() => {
        if (!user || !db) return; // Modified: Added user check

        // Order by time roughly as a string string for now, or createdAt
        // ideally we'd parse time, but simple string sort works for fixed format (HH:MM AM/PM) if consistent
        // For now, let's just sort by creation or we can try to sort by 'time' string if possible
        const q = query(collection(db, "events"), orderBy("time", "asc"));

        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const eventsData: ScheduleEvent[] = [];
            querySnapshot.forEach((doc) => {
                const data = doc.data() as Omit<ScheduleEvent, 'id'>;
                eventsData.push({ id: doc.id, ...data });
            });
            setEvents(eventsData);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching events:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const addEvent = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || !time.trim()) return;

        try {
            await addDoc(collection(db, "events"), {
                title,
                time,
                type,
                duration: duration.trim() || null,
                createdAt: serverTimestamp()
            });

            // Reset form
            setTitle('');
            setTime('');
            setDuration('');
            setIsAdding(false);
        } catch (error) {
            console.error("Error adding event:", error);
            alert("Failed to add event");
        }
    };

    return (
        <div className="container">
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>Kids' Schedule</h1>
                    <p className={styles.subtitle}>Daily Events</p>
                </div>
                <Button onClick={() => setIsAdding(!isAdding)}>
                    {isAdding ? 'Cancel' : '+ Add Event'}
                </Button>
            </div>

            {isAdding && (
                <Card className={styles.inputCard} style={{ marginBottom: '2rem' }}>
                    <form onSubmit={addEvent} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <Input
                                placeholder="Time (e.g. 03:30 PM)"
                                value={time}
                                onChange={(e) => setTime(e.target.value)}
                                style={{ flex: 1 }}
                            />
                            <Input
                                placeholder="Event Title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                style={{ flex: 2 }}
                            />
                        </div>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <select
                                value={type}
                                onChange={(e) => setType(e.target.value)}
                                style={{
                                    padding: '0.5rem',
                                    borderRadius: '8px',
                                    border: '1px solid #ccc',
                                    flex: 1
                                }}
                            >
                                <option value="transport">Transport</option>
                                <option value="activity">Activity</option>
                                <option value="lesson">Lesson</option>
                                <option value="meal">Meal</option>
                                <option value="other">Other</option>
                            </select>
                            <Input
                                placeholder="Duration (optional)"
                                value={duration}
                                onChange={(e) => setDuration(e.target.value)}
                                style={{ flex: 1 }}
                            />
                            <Button type="submit" variant="secondary">Save</Button>
                        </div>
                    </form>
                </Card>
            )}

            <div className={styles.timeline}>
                {loading ? (
                    <p style={{ opacity: 0.6, textAlign: 'center' }}>Loading schedule...</p>
                ) : events.length === 0 ? (
                    <p style={{ opacity: 0.6, textAlign: 'center' }}>No events scheduled yet.</p>
                ) : (
                    events.map((item) => (
                        <div key={item.id} className={styles.timelineItem}>
                            <div className={styles.timeColumn}>
                                <span className={styles.time}>{item.time}</span>
                            </div>
                            <div className={styles.contentColumn}>
                                <Card className={styles.eventCard}>
                                    <div className={styles.eventHeader}>
                                        <h3 className={styles.eventTitle}>{item.title}</h3>
                                        <span className={`${styles.tag} ${styles[item.type]}`}>{item.type}</span>
                                    </div>
                                    {item.duration && (
                                        <p className={styles.duration}>Duration: {item.duration}</p>
                                    )}
                                </Card>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
