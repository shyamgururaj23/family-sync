"use client";

import { useAuth } from "@/components/auth/AuthProvider";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import styles from "./page.module.css";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
    const { user, signInWithGoogle } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (user) {
            router.push('/');
        }
    }, [user, router]);

    return (
        <div className={styles.container}>
            <Card className={styles.loginCard}>
                <h1 className={styles.title}>Family Sync</h1>
                <p className={styles.subtitle}>Sign in to manage your family schedule</p>
                <div className={styles.actions}>
                    <Button onClick={signInWithGoogle} fullWidth>
                        Sign in with Google
                    </Button>
                </div>
            </Card>
        </div>
    );
}
