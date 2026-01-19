"use client";

"use client";

import Link from 'next/link';
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import styles from './Navbar.module.css';

export default function Navbar() {
    const pathname = usePathname();
    const { user, logout } = useAuth();

    // Don't show navbar on login page
    if (pathname === '/login') return null;

    return (
        <nav className={styles.navbar}>
            <div className={styles.logo}>Family Sync</div>
            <div className={styles.links}>
                <Link href="/" className={`${styles.link} ${pathname === '/' ? styles.active : ''}`}>
                    Home
                </Link>
                <Link href="/schedule" className={`${styles.link} ${pathname === '/schedule' ? styles.active : ''}`}>
                    Schedule
                </Link>
                {user && (
                    <button onClick={logout} className={styles.logoutBtn}>
                        Sign Out
                    </button>
                )}
            </div>
        </nav>
    );
}
