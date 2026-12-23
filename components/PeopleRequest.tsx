"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { FEEDBACK_EMAIL } from "@/lib/siteConfig";

type Errors = {
  email?: string;
  nickname?: string;
  message?: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FORM_ENDPOINT = `https://formsubmit.co/ajax/${FEEDBACK_EMAIL}`;

type Status = "idle" | "sending" | "sent" | "error";

export function PeopleRequest({ siteTitle }: { siteTitle: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const bandRef = useRef<HTMLElement>(null);
  const [glowVisible, setGlowVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [nickname, setNickname] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");

  const close = () => {
    dialogRef.current?.close();
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const onClose = () => {
      setOpen(false);
      setStatus("idle");
      setErrors({});
    };
    dialog.addEventListener("close", onClose);
    return () => dialog.removeEventListener("close", onClose);
  }, []);

  useEffect(() => {
    const band = bandRef.current;
    if (!band) return;
    if (typeof IntersectionObserver === "undefined") {
      setGlowVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        setGlowVisible(entry.isIntersecting);
      },
      { threshold: 0.35, rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(band);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = previous;
    };
  }, [open]);

  const openDialog = () => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    setStatus("idle");
    setErrors({});
    dialog.showModal();
    setOpen(true);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const next: Errors = {};
    if (!EMAIL_RE.test(email.trim())) next.email = "Укажи корректный email";
    if (!nickname.trim()) next.nickname = "Введи никнейм";
    if (message.trim().length < 10) next.message = "Напиши чуть подробнее";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setStatus("sending");
    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          _subject: `Добавить ник в список — ${siteTitle}: ${nickname.trim()}`,
          _template: "table",
          _captcha: "false",
          Никнейм: nickname.trim(),
          "Email для ответа": email.trim(),
          Сообщение: message.trim(),
        }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setStatus("sent");
      setEmail("");
      setNickname("");
      setMessage("");
    } catch {
      setStatus("error");
    }
  };

  return (
    <>
      <section
        ref={bandRef}
        className="people-band"
        aria-label="Обратная связь"
      >
        <div
          className={`people-band__glow${glowVisible ? " is-visible" : ""}`}
          aria-hidden="true"
        />
        <div className="people-band__inner">
          <figure className="people-band__quote">
            <blockquote>
              <p>
                «Я был там, Гендальф. Я был там три тысячи лет назад».
              </p>
            </blockquote>
          </figure>
          <div className="people-band__foot">
            <p className="people-band__cite">
              Элронд, «Властелин колец»
            </p>
            <button
              type="button"
              className="people-band__action"
              aria-haspopup="dialog"
              onClick={openDialog}
            >
              <span>Вписать своё имя</span>
            </button>
          </div>
        </div>
      </section>

      <dialog
        ref={dialogRef}
        className="people-modal"
        aria-labelledby="people-modal-title"
        aria-describedby="people-modal-desc"
        onClick={(event) => {
          if (event.target === dialogRef.current) close();
        }}
      >
        <div className="people-modal__top">
          <p className="people-modal__crumb">
            <span>Артефакт</span>
            <span aria-hidden="true">/</span>
            <span>{siteTitle}</span>
            <span aria-hidden="true">/</span>
            <span>Люди</span>
          </p>
          <button
            type="button"
            className="people-modal__close"
            onClick={close}
          >
            Закрыть
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <div className="people-modal__body">
          <div className="people-modal__intro">
            <p className="people-modal__site">{siteTitle}</p>
            <h2 id="people-modal-title" className="people-modal__title">
              Добавить имя
            </h2>
            <p id="people-modal-desc" className="people-modal__desc">
              Твоего никнейма нет в списке? Извини. Напиши на почту и он
              обязательно появится.
            </p>
          </div>

          <form className="people-modal__form" onSubmit={submit} noValidate>
            <label className="people-field">
              <span className="people-field__label">Твой Email</span>
              <span className="people-field__control">
                <input
                  className="people-field__input"
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="name@mail.ru"
                  value={email}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={
                    errors.email ? "people-email-error" : undefined
                  }
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (errors.email)
                      setErrors({ ...errors, email: undefined });
                  }}
                />
                {errors.email ? (
                  <span
                    id="people-email-error"
                    className="people-field__error"
                  >
                    {errors.email}
                  </span>
                ) : null}
              </span>
            </label>

            <label className="people-field">
              <span className="people-field__label">Твой никнейм</span>
              <span className="people-field__control">
                <input
                  className="people-field__input"
                  type="text"
                  name="nickname"
                  autoComplete="nickname"
                  placeholder="Как на форуме"
                  value={nickname}
                  aria-invalid={Boolean(errors.nickname)}
                  aria-describedby={
                    errors.nickname ? "people-nickname-error" : undefined
                  }
                  onChange={(event) => {
                    setNickname(event.target.value);
                    if (errors.nickname)
                      setErrors({ ...errors, nickname: undefined });
                  }}
                />
                {errors.nickname ? (
                  <span
                    id="people-nickname-error"
                    className="people-field__error"
                  >
                    {errors.nickname}
                  </span>
                ) : null}
              </span>
            </label>

            <label className="people-field people-field--message">
              <span className="people-field__label">Сообщение</span>
              <span className="people-field__control">
                <textarea
                  className="people-field__input people-field__input--area"
                  name="message"
                  rows={3}
                  placeholder="Пару слов о себе"
                  value={message}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={
                    errors.message ? "people-message-error" : undefined
                  }
                  onChange={(event) => {
                    setMessage(event.target.value);
                    if (errors.message)
                      setErrors({ ...errors, message: undefined });
                  }}
                />
                {errors.message ? (
                  <span
                    id="people-message-error"
                    className="people-field__error"
                  >
                    {errors.message}
                  </span>
                ) : null}
              </span>
            </label>

            <div className="people-modal__foot">
              <p className="people-modal__hint" aria-live="polite">
                {status === "sent"
                  ? "Письмо отправлено. Спасибо!"
                  : status === "error"
                    ? "Не удалось отправить письмо. Попробуй ещё раз."
                    : status === "sending"
                      ? "Отправляем письмо…"
                      : ""}
              </p>
              <button
                type="submit"
                className="people-modal__submit"
                disabled={status === "sending"}
              >
                Отправить
              </button>
            </div>
          </form>
        </div>
      </dialog>
    </>
  );
}
