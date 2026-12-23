"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import HCaptcha from "@hcaptcha/react-hcaptcha";
import {
  FEEDBACK_EMAIL,
  HCAPTCHA_SITE_KEY,
  WEB3FORMS_ACCESS_KEY,
} from "@/lib/siteConfig";

type Errors = {
  email?: string;
  nickname?: string;
  message?: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FORM_ENDPOINT = `https://formsubmit.co/ajax/${FEEDBACK_EMAIL}`;
const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";
const SEND_TIMEOUT_MS = 12000;

type Status = "idle" | "sending" | "error";

type Toast = {
  message: string;
  tone: "success" | "error";
};

export function PeopleRequest({ siteTitle }: { siteTitle: string }) {
  const bandRef = useRef<HTMLElement>(null);
  const [glowVisible, setGlowVisible] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [nickname, setNickname] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [captchaToken, setCaptchaToken] = useState("");
  const captchaRef = useRef<HCaptcha>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (next: Toast) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast(next);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 4500);
  };

  useEffect(() => {
    setMounted(true);
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const close = () => {
    setOpen(false);
    setStatus("idle");
    setErrors({});
    setCaptchaToken("");
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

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
    setStatus("idle");
    setErrors({});
    setCaptchaToken("");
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

    if (!captchaToken) {
      showToast({
        message: "Подтверди, что ты не робот.",
        tone: "error",
      });
      return;
    }

    setStatus("sending");
    const controller = new AbortController();
    const timeout = window.setTimeout(
      () => controller.abort(),
      SEND_TIMEOUT_MS,
    );
    try {
      const subject = `Добавить ник в список — ${siteTitle}: ${nickname.trim()}`;
      const useWeb3Forms = Boolean(WEB3FORMS_ACCESS_KEY);
      const body = useWeb3Forms
        ? (() => {
            const formData = new FormData();
            formData.append("access_key", WEB3FORMS_ACCESS_KEY);
            formData.append("h-captcha-response", captchaToken);
            formData.append("subject", subject);
            formData.append("from_name", `${siteTitle} — заявка`);
            formData.append("email", email.trim());
            formData.append("nickname", nickname.trim());
            formData.append("message", message.trim());
            return formData;
          })()
        : JSON.stringify({
            _subject: subject,
            _template: "table",
            _captcha: "false",
            Никнейм: nickname.trim(),
            "Email для ответа": email.trim(),
            Сообщение: message.trim(),
          });
      const response = await fetch(
        useWeb3Forms ? WEB3FORMS_ENDPOINT : FORM_ENDPOINT,
        {
          method: "POST",
          signal: controller.signal,
          headers: useWeb3Forms
            ? { Accept: "application/json" }
            : {
                "Content-Type": "application/json",
                Accept: "application/json",
              },
          body,
        },
      );
      const data = (await response.json().catch(() => null)) as {
        success?: boolean | string;
      } | null;
      if (
        !response.ok ||
        String(data?.success).toLowerCase() !== "true"
      ) {
        throw new Error(`HTTP ${response.status}`);
      }
      setEmail("");
      setNickname("");
      setMessage("");
      setStatus("idle");
      close();
      showToast({
        message: "Письмо отправлено. Спасибо!",
        tone: "success",
      });
    } catch {
      setStatus("error");
      setCaptchaToken("");
      captchaRef.current?.resetCaptcha();
      showToast({
        message: "Не удалось отправить письмо. Попробуй ещё раз.",
        tone: "error",
      });
    } finally {
      window.clearTimeout(timeout);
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

      {mounted
        ? createPortal(
            <>
              {open ? (
                <div
                  className="people-modal-backdrop"
                  aria-hidden="true"
                  onClick={close}
                />
              ) : null}
              <dialog
        open={open}
        className="people-modal"
        aria-labelledby="people-modal-title"
        aria-describedby="people-modal-desc"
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
              {open ? (
                <div className="people-captcha">
                  <HCaptcha
                    ref={captchaRef}
                    sitekey={HCAPTCHA_SITE_KEY}
                    size="normal"
                    reCaptchaCompat={false}
                    languageOverride="ru"
                    onVerify={(token) => setCaptchaToken(token)}
                    onExpire={() => setCaptchaToken("")}
                    onError={() => setCaptchaToken("")}
                  />
                </div>
              ) : null}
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
        {toast && open ? (
          <div
            className={`people-toast people-toast--${toast.tone}`}
            role="status"
            aria-live="polite"
          >
            {toast.message}
          </div>
        ) : null}
      </dialog>
              {toast && !open ? (
                <div
                  className={`people-toast people-toast--${toast.tone}`}
                  role="status"
                  aria-live="polite"
                >
                  {toast.message}
                </div>
              ) : null}
            </>,
            document.body,
          )
        : null}
    </>
  );
}
