const paths={
 bolt:'<path d="M14 2 4 14h7l-1 8 10-12h-7z"/>',
 tracker:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 16v-4m4 4V7m4 9v-6"/>',
 sprout:'<path d="M12 21v-6Q11 7 3 9q0 7 9 6m0-3Q12 3 21 3q0 9-9 9"/>',
 spark:'<path d="M10 4Q11 12 18 13 11 14 10 22 9 14 2 13 9 12 10 4ZM19 2v6m-3-3h6"/>',
 bell:'<path d="M4 17h16l-2-4V9a6 6 0 0 0-12 0v4zM10 20q2 3 4 0"/>',
 compass:'<circle cx="12" cy="12" r="9.7"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5z"/>',
 bookmark:'<path d="M5.5 5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v16L12 17l-6.5 4z"/>',
 share:'<circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><circle cx="6" cy="12" r="3"/><path d="m9 10.5 6.5-4M9 13.5l6.5 4"/>',
 help:'<circle cx="12" cy="12" r="9.6"/><path d="M9 9a3 3 0 1 1 4.5 2.6q-1.5.7-1.5 2.1m0 3h.01"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 all:'<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
 ambassadors:'<path d="M4 7h6L20 3v16l-10-4H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2ZM6 15l1 6h4l-1-6V7m12 3v2"/>',
 bounties:'<path d="M7 3h10v6a5 5 0 0 1-10 0zM7 5H3v2q0 4 4.5 4M17 5h4v2q0 4-4.5 4M12 14v4M7 21h10M10 18h4l1.5 3h-7z"/>',
 grants:'<path d="M2 9V6l10-4 10 4v3zM5 12v6m5-6v6m4-6v6m5-6v6M3 21h18"/>',
 hackathons:'<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>',
 creators:'<path d="m16 4 4 4m-6-2 2-2q2-2 4 0t0 4L8 20l-5 1 1-5L14 6zM13 21h8"/>',
 filter:'<path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
 sort:'<path d="M3 5h18M3 12h12M3 19h6"/>',
 down:'<path d="m6 9 6 6 6-6"/>', grid:[3,13.5].flatMap(x=>[3,13.5].map(y=>'<rect x="'+x+'" y="'+y+'" rx="1.3" width="7.5" height="7.5"/>')).join(''),
 list:'<path d="M3 5h.5m4 0H21M3 12h.5m4 0H21M3 19h.5m4 0H21"/>',
 clock:'<circle cx="12" cy="12" r="9.4"/><path d="M12 6.5v6l3.5 2"/>',
 coin:'<circle cx="9" cy="9" r="6.6"/><path d="M9 7v4m-1 10a7 7 0 0 0 9.5-11M16 15l-2 2"/>',
 gift:'<path d="M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C12 2 5 1 5 5Q5 8 12 8C12 2 19 1 19 5Q19 8 12 8"/>',
 check:'<path d="m5 12 5 5 9-10"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2"/>',
 verify:'<path stroke="none" fill="#3379ff" d="M9 2Q12-1 15 2q4-1 5 3 4 1 3 5 2 2 0 5-1 4-4 4-2 4-6 3-3 2-6-1-4 0-4-4-4-2-2-6-1-4 3-6 1-4 5-3Z"/><path stroke="white" stroke-width="2.4" d="m7.5 12 3 3 6-6"/>'
};
function icon(name,size=18){return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>'}
document.querySelectorAll('[data-icon]').forEach(n=>n.outerHTML=icon(n.dataset.icon,n.dataset.icon==='search'?22:18))
const symbols={
 Solana:['#08090c','<defs><linearGradient id="sol" x1="90%" x2="10%" y1="0%" y2="100%"><stop stop-color="#00ffa3"/><stop offset=".5" stop-color="#60a8ed"/><stop offset="1" stop-color="#ba38ff"/></linearGradient></defs><path fill="url(#sol)" d="M10 9h22l-5 5H5zm-5 7h22l5 5H10zm5 7h22l-5 5H5z"/>'],
 TokenPocket:['#2786fb','<path d="M4 9h18l-3 4h-5v15l-4-3V13H7zm12 6h8a2 2 0 0 0 0-4h-2l2-3a6 6 0 0 1 0 12h-4v6l-4 3z"/>'],
 Starknet:['#0c0c39','<circle cx="26" cy="10" r="3.4" fill="#ff8167"/><path d="M12 7q0 6-6 6 6 0 6 6 0-6 6-6-6 0-6-6"/><path fill="#ee7472" d="M3 22c12 9 17-19 31-3-10-6-14 19-31 3"/><path d="M3 22c12 7 20-14 31-3-11-4-19 21-31 3"/>'],
 Immutable:['#0d1014','<path d="M6 8h6l18 21h-6zM24 8h6L21 18l-3-3zM6 29l9-10 3 3-6 7z"/>'],
 Chainlink:['#2657ef','<path d="m18 5 11 6.5v13L18 31 7 24.5v-13z" stroke="white" fill="none" stroke-width="4.5"/>'],
 Colosseum:['#ff592e','<path d="M5 28V13l26-7v22h-4V15l-4 1v12h-4V17l-4 1v10h-4v-9l-3 1v8z"/>'],
 Binance:['#171717','<path fill="#ffca16" d="m18 4 8 8-3 3-5-5-5 5-3-3zM4 18l4-4 4 4-4 4zm10 0 4-4 4 4-4 4zm10 0 4-4 4 4-4 4zm-14 6 3-3 5 5 5-5 3 3-8 8z"/>'],
 'Trust Wallet':['#1857ff','<path d="M18 5Q25 9 29 9 29 26 18 31 7 26 7 9 12 9 18 5"/><path fill="#93dfff" d="M18 5Q25 9 29 9 29 26 18 31"/>'],
 Ethereum:['#eff1ff','<path fill="#7581be" d="M18 3 9 19l9 5zM9 21l9 12v-7z"/><path fill="#29356f" d="m18 3 9 16-9 5zM27 21l-9 12v-7z"/>'],
 Avalanche:['#e84142','<path d="M5 26 16 7q2-3 3 0l2.5 4.5L13 27H6zm13 1 6-10 6 10z"/>'],
 'The Graph':['#6948f6','<circle cx="16" cy="15" r="8" fill="none" stroke="white" stroke-width="3"/><circle cx="27" cy="7" r="2"/><path stroke="white" stroke-width="3" d="m15 31 12-12"/>'],
 Coinbase:['#1652f0','<circle cx="18" cy="18" r="12"/><rect x="13" y="13" width="10" height="10" rx="1" fill="#1652f0"/>'],
 Filecoin:['#009cff','<text x="11" y="26" font-size="24" font-family="serif" font-style="italic">ƒ</text><path d="m11 14 13 2v2l-13-2zm0 4 13 2v2l-13-2z"/>'],
 Base:['#154bff','<rect x="8" y="8" width="20" height="20" rx="2"/>'],
 Aptos:['#0b1416','<path d="M6 13h24M6 18h24M6 23h24" stroke="white" stroke-width="3"/>'],
 'Superteam':['#591be6','<path d="M5 9h26l-4 5H5zm4 7h18l-4 5H9zm4 7h10l-5 6z"/>']
};
function logo(brand){
 let [bg,s]=symbols[brand]||symbols[brand.split(' ')[0]]||[['#15182b','#4651ed','#1271a2','#dc4b32','#2155a3','#7722b9'][brand.charCodeAt(1)%6],'<text x="18" y="24" text-anchor="middle" font-size="16" font-weight="800">'+(brand.match(/[A-Z0-9]/g)||[brand[0]]).slice(0,2).join('')+'</text>'];
 return '<svg class="logo" aria-hidden="true" viewBox="0 0 36 36" style="background:'+bg+'" fill="white">'+s+'</svg>'
}
