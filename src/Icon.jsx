const shapes = {
  search: <> <circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /> </>,
  heart: <> <path d="M20.8 8.2c0 4.2-8.8 9.3-8.8 9.3S3.2 12.4 3.2 8.2a4.6 4.6 0 0 1 8.8-1.9 4.6 4.6 0 0 1 8.8 1.9Z" /> </>,
  bag: <> <path d="M5 8h14l1 13H4L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /> </>,
  user: <> <circle cx="12" cy="8" r="3.1" /><path d="M5 20v-1a7 7 0 0 1 14 0v1" /> </>,
  menu: <> <path d="M4 6h16M4 12h16M4 18h16" /> </>,
  home: <> <path d="m3 11 9-8 9 8M5 10v10h5v-5h4v5h5V10" /> </>,
  grid: <> <rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /> </>,
  orders: <> <rect x="5" y="3" width="14" height="18" rx="2" /><path d="M8 8h8m-8 4h8m-8 4h5" /> </>,
  close: <> <path d="m6 6 12 12M6 18 18 6" /> </>,
  pause: <> <path d="M9 5v14m6-14v14" /> </>,
  play: <> <path d="m9 5 10 7-10 7Z" /> </>,
  eye: <> <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" /><circle cx="12" cy="12" r="2.3" /> </>,
  eyeoff: <> <path d="m4 4 16 16M10 6.2c.6-.1 1.3-.2 2-.2 6 0 9.5 6 9.5 6a14 14 0 0 1-3.2 3.5M6 7.7A14 14 0 0 0 2.5 12s3.5 6 9.5 6c1.2 0 2.3-.2 3.3-.6" /> </>,
  leaf: <> <path d="M5 20c3-6 8-10 13-13M7 16C2 8 13 3 21 3c0 8-3 17-11 15" /> </>
};

export function Icon({ name }) {
  return (
    <svg className="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      {shapes[name]}
    </svg>
  );
}
