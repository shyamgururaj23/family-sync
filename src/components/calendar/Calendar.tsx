import React, { useState } from 'react';
import {
    format,
    startOfMonth,
    endOfMonth,
    startOfWeek,
    endOfWeek,
    eachDayOfInterval,
    isSameMonth,
    isSameDay,
    addMonths,
    subMonths
} from 'date-fns';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import styles from './Calendar.module.css';

interface CalendarProps {
    selectedDate: Date;
    onSelectDate: (date: Date) => void;
    className?: string; // Allow custom classes
}

export const Calendar = ({ selectedDate, onSelectDate, className }: CalendarProps) => {
    const [currentMonth, setCurrentMonth] = useState(new Date());

    const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
    const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));

    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const days = eachDayOfInterval({ start: startDate, end: endDate });

    const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

    return (
        <Card glass className={`${styles.calendar} ${className || ''}`}>
            <div className={styles.header}>
                <button onClick={prevMonth} className={styles.navBtn}>&lt;</button>
                <h3 className={styles.monthTitle}>{format(currentMonth, 'MMMM yyyy')}</h3>
                <button onClick={nextMonth} className={styles.navBtn}>&gt;</button>
            </div>

            <div className={styles.grid}>
                {weekDays.map(day => (
                    <div key={day} className={styles.weekDay}>{day}</div>
                ))}

                {days.map(day => {
                    const isSelected = isSameDay(day, selectedDate);
                    const isCurrentMonth = isSameMonth(day, currentMonth);
                    const isToday = isSameDay(day, new Date());

                    return (
                        <div
                            key={day.toISOString()}
                            onClick={() => onSelectDate(day)}
                            className={`
                ${styles.day} 
                ${!isCurrentMonth ? styles.disabled : ''} 
                ${isSelected ? styles.selected : ''}
                ${isToday ? styles.today : ''}
              `}
                        >
                            {format(day, 'd')}
                        </div>
                    );
                })}
            </div>
        </Card>
    );
};
