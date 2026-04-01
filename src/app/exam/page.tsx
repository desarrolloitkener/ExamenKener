"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import styles from "./exam.module.css";
import { EXAM_DURATION_MS, QUESTIONS } from "@/lib/exam";
import { clearAttemptStorage, safeJsonParse, STORAGE_KEYS } from "@/lib/storage";

type Answers = Record<string, string>;

function formatMs(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function ExamPage() {
  const router = useRouter();
  const [name, setName] = useState<string>("");
  const [attemptId, setAttemptId] = useState<string>("");
  const [startedAt, setStartedAt] = useState<number>(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [now, setNow] = useState<number>(() => Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [lockedMessage, setLockedMessage] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(
    null,
  );
  const [missingIds, setMissingIds] = useState<Set<string>>(() => new Set());
  const submittedRef = useRef(false);

  const remainingMs = useMemo(() => {
    if (!startedAt) return EXAM_DURATION_MS;
    return EXAM_DURATION_MS - (now - startedAt);
  }, [now, startedAt]);

  const isTimeUp = remainingMs <= 0;
  const isLocked = isTimeUp || Boolean(lockedMessage) || submittedRef.current;

  useEffect(() => {
    const storedName = localStorage.getItem(STORAGE_KEYS.name);
    if (!storedName) {
      router.replace("/");
      return;
    }
    setName(storedName);

    const existingAttemptId = localStorage.getItem(STORAGE_KEYS.attemptId);
    const existingStartedAt = Number(localStorage.getItem(STORAGE_KEYS.startedAt) || "0");
    const existingAnswers =
      safeJsonParse<Answers>(localStorage.getItem(STORAGE_KEYS.answers)) || {};

    const nextAttemptId = existingAttemptId || crypto.randomUUID();
    const nextStartedAt = existingStartedAt || Date.now();
    setAttemptId(nextAttemptId);
    setStartedAt(nextStartedAt);
    setAnswers(existingAnswers);

    localStorage.setItem(STORAGE_KEYS.attemptId, nextAttemptId);
    localStorage.setItem(STORAGE_KEYS.startedAt, String(nextStartedAt));
    if (!existingAttemptId) localStorage.setItem(STORAGE_KEYS.answers, JSON.stringify({}));
  }, [router]);

  useEffect(() => {
    // Prevent going back to the previous page while on the exam.
    // The app already shows a confirmation on reload/close; this blocks browser back-navigation.
    if (typeof window === "undefined") return;
    window.history.pushState(null, "", window.location.href);
    const onPopState = () => {
      window.history.pushState(null, "", window.location.href);
      setNotice({ type: "error", text: "No puedes regresar a la pantalla anterior durante el examen." });
      window.setTimeout(() => setNotice(null), 2500);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    if (!attemptId || !startedAt) return;
    // If a previous attempt expired and the user came back, cleanly reset.
    const expired = Date.now() - startedAt >= EXAM_DURATION_MS;
    if (!expired) return;
    clearAttemptStorage();
    window.location.replace("/");
  }, [attemptId, startedAt]);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (isLocked) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isLocked]);

  useEffect(() => {
    const block = (e: Event) => {
      if (isLocked) return;
      e.preventDefault();
    };
    document.addEventListener("copy", block);
    document.addEventListener("cut", block);
    document.addEventListener("paste", block);
    return () => {
      document.removeEventListener("copy", block);
      document.removeEventListener("cut", block);
      document.removeEventListener("paste", block);
    };
  }, [isLocked]);

  useEffect(() => {
    if (!isTimeUp) return;
    if (submittedRef.current) return;
    if (!name || !attemptId || !startedAt) return;

    submittedRef.current = true;
    setLockedMessage("Se terminó el tiempo. Guardando y regresando al inicio…");

    void submitAttempt("timeout").finally(() => {
      window.setTimeout(() => {
        clearAttemptStorage();
        window.location.replace("/");
      }, 1400);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTimeUp, name, attemptId, startedAt]);

  function setAnswer(qid: string, value: string) {
    if (isLocked) return;
    if (missingIds.has(qid)) {
      setMissingIds((prev) => {
        const next = new Set(prev);
        next.delete(qid);
        return next;
      });
    }
    setAnswers((prev) => {
      const next = { ...prev, [qid]: value };
      localStorage.setItem(STORAGE_KEYS.answers, JSON.stringify(next));
      return next;
    });
  }

  async function submitAttempt(reason: "finished" | "timeout") {
    const payload = {
      name,
      attemptId,
      startedAt,
      endedAt: Date.now(),
      reason,
      answers,
    };

    const res = await fetch("/api/submit", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) return;
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    const msg = data?.error || `HTTP ${res.status}`;
    throw new Error(msg);
  }

  async function finish() {
    if (isLocked || submitting) return;

    const missing = QUESTIONS.map((q, idx) => ({
      id: q.id,
      idx,
      empty: !(answers[q.id] ?? "").trim(),
    })).filter((x) => x.empty);

    if (missing.length > 0) {
      const nextMissing = new Set(missing.map((m) => m.id));
      setMissingIds(nextMissing);
      const nums = missing.map((m) => m.idx + 1);
      const label =
        nums.length === 1
          ? `Te falta responder la pregunta ${nums[0]}.`
          : `Te falta responder las preguntas: ${nums.join(", ")}.`;
      setNotice({ type: "error", text: label });

      const firstId = missing[0]?.id;
      const el = firstId ? document.getElementById(`q-${firstId}`) : null;
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    setSubmitting(true);
    submittedRef.current = true;
    setLockedMessage("Enviando respuestas…");
    try {
      await submitAttempt("finished");
      setNotice({ type: "success", text: "Respuestas guardadas correctamente." });
      setLockedMessage("Respuestas enviadas. Redirigiendo al inicio…");
      window.setTimeout(() => {
        clearAttemptStorage();
        window.location.replace("/");
      }, 1200);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Error desconocido";
      submittedRef.current = false;
      setLockedMessage(null);
      setNotice({ type: "error", text: `No se pudo guardar. ${msg}` });
    } finally {
      setSubmitting(false);
    }
  }

  if (!name) return null;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.brandRow}>
            <Image src="/kener-logo.svg" alt="Kener" width={132} height={36} priority />
          </div>
          <div className={styles.kicker}>Examen · Respuesta abierta</div>
          <div className={styles.nameRow}>
            <div className={styles.nameLabel}>Nombre:</div>
            <div className={styles.nameValue}>{name}</div>
          </div>
        </div>

        <div className={styles.timerBox} aria-live="polite">
          <div className={styles.timerLabel}>Tiempo restante</div>
          <div className={styles.timerValue}>{formatMs(remainingMs)}</div>
        </div>
      </header>

      <main className={styles.main}>
        <section className={styles.instructions}>
          <h2 className={styles.h2}>Instrucciones</h2>
          <p>
            Lee detenidamente cada pregunta y contesta de manera clara y estructurada.
          </p>
          <p className={styles.smallNote}>
            Copiar/pegar está deshabilitado. Si recargas la página perderás el progreso.
          </p>
        </section>

        {notice ? (
          <section
            className={notice.type === "success" ? styles.noticeSuccess : styles.noticeError}
            role="status"
          >
            {notice.text}
          </section>
        ) : null}

        {lockedMessage ? (
          <section className={styles.lockedBanner} role="status">
            {lockedMessage}
          </section>
        ) : null}

        <section className={styles.questions} aria-disabled={isLocked}>
          {QUESTIONS.map((q, idx) => (
            <div
              key={q.id}
              id={`q-${q.id}`}
              className={`${styles.qCard} ${missingIds.has(q.id) ? styles.qMissing : ""}`}
            >
              <div className={styles.qTitle}>
                <span className={styles.qNumber}>{idx + 1}.</span> {q.text}
              </div>
              <textarea
                className={styles.textarea}
                value={answers[q.id] || ""}
                onChange={(e) => setAnswer(q.id, e.target.value)}
                onPaste={(e) => e.preventDefault()}
                onCopy={(e) => e.preventDefault()}
                onCut={(e) => e.preventDefault()}
                disabled={isLocked}
                rows={6}
              />
            </div>
          ))}
        </section>

        <footer className={styles.footer}>
          <button className={styles.finishButton} onClick={finish} disabled={isLocked || submitting}>
            Finalizar
          </button>
        </footer>
      </main>
    </div>
  );
}

