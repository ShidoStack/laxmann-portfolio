// The pin edge is y=0. All drawing units are CSS pixels. The chain feeds
// through the pulley, with its repeat phase locked to the bottom shackle.
export function Hoist(){
  return <div className="coupling" aria-hidden="true">
    <svg width="88" height="1" overflow="visible" className="hoist-drawing">
      <defs>
        <linearGradient id="link-steel">
          <stop stopColor="#242220"/><stop offset=".19" stopColor="#999a99"/>
          <stop offset=".36" stopColor="#f5f5f2"/><stop offset=".57" stopColor="#515152"/>
          <stop offset=".8" stopColor="#d6d5d2"/><stop offset="1" stopColor="#252423"/>
        </linearGradient>
        <linearGradient id="enamel" x2=".9" y2=".45">
          <stop stopColor="#9a0d08"/><stop offset=".28" stopColor="#ff5543"/>
          <stop offset=".64" stopColor="#ed160d"/><stop offset="1" stopColor="#8a0804"/>
        </linearGradient>
        <g id="wide-link" fill="none">
          <rect x="-3.6" y="-7.6" width="7.2" height="15.2" rx="3.6" stroke="#171716" strokeWidth="3.4"/>
          <rect x="-3.6" y="-7.6" width="7.2" height="15.2" rx="3.6" stroke="url(#link-steel)" strokeWidth="1.85"/>
          <path d="M-3.7 3V-3M3.2 0v4" stroke="#eee" strokeWidth=".75"/>
        </g>
        <pattern id="link-pair" x="-7" y="-64" width="14" height="20" patternUnits="userSpaceOnUse" viewBox="0 0 14 20">
          <use href="#wide-link" x="7" y="10"/>
          <path d="M7 0v7M7 20v-7" stroke="#141311" strokeWidth="5" strokeLinecap="round"/>
          <path d="M6.6 0v6.8M6.6 20v-6.8" stroke="#a7a7a7" strokeWidth="2.4" strokeLinecap="round"/>
          <path d="M6 0v4M6 20v-5" stroke="white" strokeWidth=".9"/>
          <path d="M4 15q1 4 6 1" fill="none" stroke="#282726" strokeWidth="1.4"/>
        </pattern>
        <g id="pin-bolt"><circle r="3" fill="url(#link-steel)" stroke="#242325"/><path d="m-1 1 2-2" stroke="#151414"/></g>
      </defs>
      <g transform="translate(44 0)">
        <g className="eyelet">
          <rect x="-23" y="-1" width="46" height="12" rx="3" fill="#36312e" stroke="#9d958d"/>
          <use href="#pin-bolt" x="-16" y="5"/><use href="#pin-bolt" x="16" y="5"/>
          <path d="M-9 6V-2a9 9 0 0 1 18 0v8" fill="none" stroke="#24201c" strokeWidth="7"/>
          <path d="M-9 6V-2a9 9 0 0 1 18 0v8" fill="none" stroke="url(#link-steel)" strokeWidth="5"/>
        </g>
        <g className="lift-hook">
          <rect className="hoist-links" x="-7" width="14" fill="url(#link-pair)"/>
          <g className="trolley">
            <use href="#wide-link" y="6"/>
            <use href="#pin-bolt"/>
          </g>
          <path d="M0-48v11" stroke="#171614" strokeWidth="5" strokeLinecap="round"/>
          <path d="M-1-48v11" stroke="#aaa" strokeWidth="1.8"/>
          <use href="#wide-link" y="-39"/>
          <path d="M-11-37H11L13-25 6-21H-6L-13-25Z" fill="url(#enamel)" stroke="#630c07"/>
          <use href="#pin-bolt" x="-7" y="-30"/><use href="#pin-bolt" x="7" y="-30"/>
          <path d="M-1-24L10-13" stroke="#39342e" strokeWidth="3"/>
          <path d="M-1-24L10-13" stroke="#e9e5db" strokeWidth="1.3"/>
          <path d="M-4-24H4V-20Q-6-17-5-12C-4-5 6-6 8-14L7-17 13-15C14-3 4 1-5-2Q-20-10-4-22Z"
            stroke="#76110b" strokeWidth="1.1" fill="url(#enamel)"/>
          <path d="M-3-19Q-15-8-3-4M-9-35H7" stroke="#ff9a85" strokeWidth="1.3" fill="none"/>
        </g>
        <path d="M9 5V-3Q9-9 4-10" fill="none" stroke="#777574" strokeWidth="4"/>
      </g>
    </svg>
  </div>;
}
