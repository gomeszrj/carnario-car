const desenho={
 heart:<><path d="M20.8 4.8a5.5 5.5 0 0 0-7.8 0l-1 1-1-1A5.5 5.5 0 0 0 3.2 12.6L12 21l8.8-8.4a5.5 5.5 0 0 0 0-7.8Z"/></>,
 compare:<><rect x="3" y="5" width="7" height="14" rx="2"/><rect x="14" y="5" width="7" height="14" rx="2"/></>,
 search:<><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></>,
 car:<><path d="m4 10 2-5h12l2 5M3 17v2m18-2v2M6 13h2m8 0h2"/><rect x="2" y="10" width="20" height="7" rx="2"/></>,
 price:<><path d="M3 3h9l10 10-9 9L3 12z"/><circle cx="8" cy="8" r="1.3"/></>,
 down:<><path d="m6 9 6 6 6-6"/></>,
 spark:<><path d="M10 4c1.2 6 2.4 7 8 8-5.6 1-6.8 2-8 8-1.2-6-2.4-7-8-8 5.6-1 6.8-2 8-8ZM19 2v5m-2.5-2.5h5M19 17v4m-2-2h4"/></>,
 pin:<><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/></>,
};
export function Icone({nome}:{nome:keyof typeof desenho}){return <svg className="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">{desenho[nome]}</svg>}
