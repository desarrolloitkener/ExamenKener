"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import styles from "./page.module.css";
import { clearAttemptStorage, STORAGE_KEYS } from "@/lib/storage";

export default function Home() {
  const router = useRouter();
  const [name, setName] = useState("");
  const canStart = useMemo(() => name.trim().length >= 3, [name]);

  useEffect(() => {
    clearAttemptStorage();
  }, []);

  function startExam() {
    const trimmed = name.trim();
    if (trimmed.length < 3) return;
    localStorage.setItem(STORAGE_KEYS.name, trimmed);
    router.push("/exam");
  }

  return (
    <div className={styles.page}>
      <main className={styles.card}>
        <div className={styles.header}>
          <div className={styles.brand}>
            <Image
              src="/kener-logo.svg"
              alt="Kener"
              width={160}
              height={44}
              priority
            />
          </div>
          <h1 className={styles.title}>Examen (respuesta abierta)</h1>
          <p className={styles.subtitle}>
            Ingresa tu nombre para comenzar. Tendrás 30 minutos.
          </p>
        </div>

        <div className={styles.form}>
          <label className={styles.label} htmlFor="name">
            Nombre completo
          </label>
          <input
            id="name"
            className={styles.input}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej. Carlos Santiago"
            autoComplete="off"
            autoCapitalize="words"
            autoCorrect="off"
            spellCheck={false}
            inputMode="text"
          />

          <button
            className={styles.primaryButton}
            onClick={startExam}
            disabled={!canStart}
          >
            Comenzar examen
          </button>
        </div>

        <div className={styles.note}>
          <p>
            Al iniciar, no se permite copiar/pegar. Si recargas durante el examen
            perderás el progreso.
          </p>
        </div>
      </main>
    </div>
  );
}
