import React from 'react';
import { ArrowUpRight } from 'lucide-react';

/** Sends people to TABLE 24. If its address changes, change it here and in vercel.json. */
export const TABLE24_URL = 'https://table24.vercel.app';

const SEATS = [
  { name: 'Hosts', src: '/table24/host.webp' },
  { name: 'Guests', src: '/table24/guest.webp' },
  { name: 'Studios', src: '/table24/studio.webp' },
  { name: 'Creatives', src: '/table24/creative.webp' },
];

const display: React.CSSProperties = {
  fontFamily: "'Archivo', 'Inter', sans-serif",
  fontStretch: '125%',
  fontWeight: 800,
  letterSpacing: '-0.03em',
  lineHeight: 1,
};

export default function Table24Promo() {
  return (
    <section
      id="table24"
      aria-labelledby="table24-title"
      className="w-full max-w-7xl mx-auto mb-28 scroll-mt-28 text-left bg-[#F6EDE1] text-[#0B0B0D] rounded-[32px] p-6 sm:p-10 lg:p-14 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center"
    >
      <div>
        <div className="flex items-center gap-3 mb-7">
          <svg viewBox="0 0 136 136" width="44" height="44" aria-hidden="true">
            <rect width="136" height="136" rx="26" fill="#E95D2A" />
            <path
              transform="translate(18 18)"
              fill="#FFFFFF"
              d="M8 0H61V28H82V0H92A8 8 0 0 1 100 8V92A8 8 0 0 1 92 100H82V46H18V82H68.5L82 100H8A8 8 0 0 1 0 92V28H43V18H0V8A8 8 0 0 1 8 0Z"
            />
          </svg>
          <div>
            <p className="text-lg" style={{ ...display, letterSpacing: 0 }}>TABLE 24</p>
            <p className="text-sm text-[#5E564C]">From Rise &amp; Render</p>
          </div>
        </div>
        <h2 id="table24-title" className="text-[34px] sm:text-5xl lg:text-[54px] mb-5" style={display}>
          We help connect Christian podcasters
        </h2>
        <p className="text-lg leading-relaxed mb-6 max-w-[34em]">
          Need a guest, a show to be on, or a place to record? Meet Christian hosts, guests, studios and creatives in DFW and online.
        </p>
        <ul className="space-y-2.5 mb-8 text-[17px] font-semibold">
          {['Share a kit people can read in 30 seconds', 'Invite someone and start talking when they say yes', 'Pick a date and plan the episode together'].map((line) => (
            <li key={line} className="flex gap-3">
              <span aria-hidden="true" className="mt-2 w-2.5 h-2.5 rounded-full bg-[#E95D2A] shrink-0" />
              {line}
            </li>
          ))}
        </ul>
        <a
          href={TABLE24_URL}
          target="_blank"
          rel="noopener"
          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 min-h-[52px] px-7 rounded-full bg-[#E95D2A] hover:bg-[#F4713F] text-[#0B0B0D] font-bold text-base transition-colors"
        >
          Join the waitlist <ArrowUpRight size={18} />
        </a>
        <p className="text-[15px] text-[#5E564C] mt-4">The first 24 seats are by invitation. The waitlist hears next.</p>
      </div>

      <ul className="grid grid-cols-2 gap-3 sm:gap-4">
        {SEATS.map((seat) => (
          <li key={seat.name} className="relative rounded-[22px] overflow-hidden">
            <img src={seat.src} alt="" width={480} height={600} loading="lazy" className="w-full aspect-square object-cover" />
            <span className="absolute left-2.5 bottom-2.5 bg-[#FFFBF5] text-[#0B0B0D] font-bold text-sm sm:text-base px-3.5 py-1.5 rounded-full">{seat.name}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
