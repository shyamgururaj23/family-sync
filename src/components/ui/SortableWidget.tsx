import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface SortableWidgetProps {
    id: string;
    children: React.ReactNode;
    className?: string;
    disabled?: boolean;
}

export function SortableWidget({ id, children, className, disabled }: SortableWidgetProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id, disabled });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        // Ensure the dragged item is on top
        zIndex: isDragging ? 100 : 'auto',
        position: 'relative' as const,
        touchAction: 'none', // Important for touch devices
    };

    return (
        <div ref={setNodeRef} style={style} {...attributes} {...listeners} className={className}>
            {children}
        </div>
    );
}
