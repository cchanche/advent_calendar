import type { ListeningLink } from "../domain/listening";

export function PlatformIcon({ platform }: { platform: ListeningLink["platform"] }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" data-platform-icon={platform}>
      {platform === "youtube" ? (
        <>
          <path
            fill="currentColor"
            d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8Z"
          />
          <path fill="var(--calendar-room)" d="m9.6 15.6 6.3-3.6-6.3-3.6Z" />
        </>
      ) : (
        <>
          <circle cx="12" cy="12" r="12" fill="currentColor" />
          <g fill="none" stroke="var(--calendar-room)" strokeLinecap="round">
            <path strokeWidth="1.8" d="M5.4 8.6c4.7-1.4 9.4-1 13.2 1.2" />
            <path strokeWidth="1.6" d="M6.2 12c4-1.2 8-.8 11.3 1.1" />
            <path strokeWidth="1.4" d="M7 15.2c3.2-.9 6.4-.6 9.3.9" />
          </g>
        </>
      )}
    </svg>
  );
}
