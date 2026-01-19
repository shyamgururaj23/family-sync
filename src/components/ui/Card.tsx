import React from 'react';
import styles from './Card.module.css';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    glass?: boolean;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
    ({ className, glass = false, children, ...props }, ref) => {
        return (
            <div
                ref={ref}
                className={`${styles.card} ${glass ? styles.glass : ''} ${className || ''}`}
                {...props}
            >
                {children}
            </div>
        );
    }
);

Card.displayName = 'Card';
