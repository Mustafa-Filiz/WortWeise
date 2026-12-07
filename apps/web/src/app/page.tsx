"use client";

import { useState, type FormEvent } from "react";
import styles from "./page.module.css";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

type ApiErrorResponse = {
  error?: {
    message?: string;
  };
};

export default function Home() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setIsSubmitting(true);

    try {
      const response = await fetch(
        `${API_URL}/api/auth/${isSignUp ? "sign-up" : "sign-in"}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            email,
            password,
            ...(isSignUp ? { displayName } : {}),
          }),
        },
      );

      if (!response.ok) {
        const error = (await response.json()) as ApiErrorResponse;
        setMessage(error.error?.message ?? "İşlem tamamlanamadı.");
        return;
      }

      setMessage(
        isSignUp ? "Hesabın oluşturuldu ve giriş yaptın." : "Giriş başarılı.",
      );

      // Sonraki adımda burayı uygulamanın ana sayfasına yönlendireceğiz.
    } catch {
      setMessage("Sunucuya bağlanılamadı. API adresini kontrol et.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const googleLoginUrl = new URL(`${API_URL}/api/auth/oidc/google/login`);

  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <h1>{isSignUp ? "Hesap oluştur" : "Giriş yap"}</h1>
        <p className={styles.description}>
          WortWeise ile Almanca kelimelerini öğren.
        </p>

        <form className={styles.form} onSubmit={handleSubmit}>
          {isSignUp && (
            <label>
              Adın
              <input
                autoComplete="name"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                maxLength={100}
              />
            </label>
          )}

          <label>
            E-posta
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>

          <label>
            Şifre
            <input
              type="password"
              autoComplete={isSignUp ? "new-password" : "current-password"}
              minLength={isSignUp ? 12 : undefined}
              maxLength={128}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            {isSignUp && (
              <span className={styles.hint}>
                Şifre en az 12 karakter olmalı.
              </span>
            )}
          </label>

          <button
            className={styles.primaryButton}
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? "İşleniyor..."
              : isSignUp
                ? "Hesap oluştur"
                : "Giriş yap"}
          </button>
        </form>

        {message && (
          <p className={styles.message} role="status">
            {message}
          </p>
        )}

        <div className={styles.separator}>veya</div>

        <a className={styles.googleButton} href={googleLoginUrl.toString()}>
          Google ile devam et
        </a>

        <button
          className={styles.switchButton}
          type="button"
          onClick={() => {
            setIsSignUp((current) => !current);
            setMessage("");
          }}
        >
          {isSignUp
            ? "Zaten hesabın var mı? Giriş yap"
            : "Hesabın yok mu? Kayıt ol"}
        </button>
      </section>
    </main>
  );
}
