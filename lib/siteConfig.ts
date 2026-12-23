/** Переключатель кастомного курсора: true — включён, false — системный курсор. */
export const ENABLE_CUSTOM_CURSOR = false;

/** Куда приходят письма из формы «Добавить ник в список». */
export const FEEDBACK_EMAIL = "semikin91@gmail.com";

/**
 * Ключ доступа Web3Forms (публичный, его не нужно скрывать).
 * Получить: https://web3forms.com — ввести FEEDBACK_EMAIL, ключ придёт на почту.
 */
export const WEB3FORMS_ACCESS_KEY =
  process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY ||
  "7d4f8a19-2e64-456e-9ea9-76c8ec2064cc";

/** Публичный site key hCaptcha для бесплатных форм Web3Forms. */
export const HCAPTCHA_SITE_KEY = "50b2fe65-b00b-4b9e-ad62-3ba471098be2";
