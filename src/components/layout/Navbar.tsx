import Link from 'next/link';
import styles from './Navbar.module.css';

export const Navbar = () => {
    return (
        <nav className={styles.nav}>
            <div className={`container ${styles.container}`}>
                <Link href="/" className={styles.logo}>
                    FamilySync
                </Link>
                <div className={styles.links}>
                    <Link href="/tasks" className={styles.link}>Tasks</Link>
                    <Link href="/schedule" className={styles.link}>Schedule</Link>
                </div>
            </div>
        </nav>
    );
};
