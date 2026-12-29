import { t, useLocale } from "../locales";
interface LogoProps {
  size?: number;
  className?: string;
}

export function Logo({ size = 32, className }: LogoProps) {
  useLocale();
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-label={t("Logo.digitalLibrary")}
      role="img"
    >
      <rect width="32" height="32" rx="8" fill="#1c1c1c" />
      <path
        d="M6.5 9.5c3.5-1.2 7-.8 9.5 1.5v13c-2.5-2.3-6-2.7-9.5-1.5v-13Z"
        fill="#3ecf8e"
      />
      <path
        d="M25.5 9.5c-3.5-1.2-7-.8-9.5 1.5v13c2.5-2.3 6-2.7 9.5-1.5v-13Z"
        fill="#24b47e"
      />
      <path d="M21 6.5h3.5v7l-1.75-1.4L21 13.5v-7Z" fill="#ffffff" />
    </svg>
  );
}
