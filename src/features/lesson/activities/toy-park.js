const park = `<svg class="bg" viewBox="0 0 900 300" preserveAspectRatio="none" aria-hidden="true">
<defs>
<g id="tree"><path d="M-23 5L-9-147H11L25 5Z" fill="#92502e"/><g fill="#4aab69"><circle cy="-156" r="95"/><circle cx="-58" cy="-105" r="60"/><circle cx="57" cy="-113" r="68"/></g><path fill="#77cb59" d="M-115-105Q-124-158-83-178Q-50-286 54-233Q98-209 90-164Q134-134 120-100Q75-82 51-112Q17-67-40-103Q-81-75-115-105"/></g>
<g id="flower"><path d="M0 0v-12M0 0h12M0 0v12M0 0h-12" stroke="white" stroke-width="14" stroke-linecap="round"/><circle r="8" fill="#ffc437"/></g>
<g id="cloud"><path fill="white" opacity=".88" d="M0 0a24 24 0 0 1 27-25a39 39 0 0 1 75 4A26 26 0 0 1 138 0Z"/></g></defs>
<use href="#cloud" x="125" y="82"/><use href="#cloud" x="570" y="121"/><use href="#cloud" transform="translate(735 56) scale(.64)"/>
<path fill="#8ad483" d="M0 185Q124 78 374 187T900 116V320H0Z"/><path fill="#77c887" d="M900 135Q784 96 521 201L900 270Z"/>
<ellipse cx="450" cy="370" rx="760" ry="186" fill="#b7e96b"/><path fill="#9cdc5a" d="M0 213Q190 242 447 226T900 200V410H0Z"/>
<use href="#tree" transform="translate(27 208) scale(1.2)"/><use href="#tree" transform="translate(884 207) scale(1.34)"/>
<path d="M0 245V150Q36 135 58 175Q107 146 127 202Q164 180 184 230Z M900 246V150Q849 123 816 186Q773 147 748 207Q710 185 691 224Z" fill="#4ab476"/>
<use href="#flower" transform="translate(65 233) scale(.8)"/><use href="#flower" transform="translate(147 209) scale(.53)"/><use href="#flower" transform="translate(806 235) scale(.86)"/><use href="#flower" transform="translate(843 205) scale(.51)"/>
</svg>`;

const artwork = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<radialGradient id="fur" cx=".4" cy=".28" r=".75"><stop stop-color="#ffce80"/><stop offset=".76" stop-color="#df8941"/><stop offset="1" stop-color="#b96130"/></radialGradient>
<g id="ear"><circle r="33" fill="var(--toy-fur, url(#fur))" stroke="var(--toy-edge, #974722)" stroke-width="4"/><circle r="19" fill="#ad532a"/><circle r="15" cy="3" fill="#ffad85"/></g>
<g id="eye"><ellipse rx="9" ry="12" fill="#392135"/><circle cx="-3" cy="-4" r="3" fill="white"/></g>
<g id="foot"><ellipse rx="35" ry="43" fill="var(--toy-fur, url(#fur))" stroke="var(--toy-edge, #974722)" stroke-width="4"/><ellipse cy="6" rx="21" ry="24" fill="#ffda99"/></g>
<symbol id="play-bear" viewBox="0 0 270 285">
<ellipse cx="135" cy="265" rx="122" ry="15" fill="#893e3440"/>
<g stroke="var(--toy-edge, #974722)" stroke-width="4" fill="var(--toy-fur, url(#fur))"><ellipse cx="133" cy="198" rx="82" ry="72"/><ellipse cx="133" cy="215" rx="50" ry="47" fill="#ffe1a3" stroke="none"/><ellipse cx="54" cy="182" rx="24" ry="44" transform="rotate(35 54 182)"/><ellipse cx="228" cy="158" rx="25" ry="48" transform="rotate(48 228 158)"/></g>
<use href="#foot" transform="translate(61 234) rotate(-26)"/><use href="#foot" transform="translate(206 234) rotate(26)"/>
<path d="M66 138Q126 153 197 138L193 166L153 177L178 210L146 219L126 180Q64 172 66 138" fill="#7451df" stroke="#492497" stroke-width="4"/>
<g transform="rotate(-6 130 100)"><use href="#ear" x="59" y="45"/><use href="#ear" x="205" y="45"/><rect x="36" y="21" width="192" height="145" rx="78" fill="var(--toy-fur, url(#fur))" stroke="var(--toy-edge, #974722)" stroke-width="4"/><ellipse cx="76" cy="116" rx="16" ry="9" fill="#fc916a"/><ellipse cx="192" cy="116" rx="16" ry="9" fill="#fc916a"/><use href="#eye" x="94" y="91"/><use href="#eye" x="175" y="91"/><ellipse cx="135" cy="121" rx="40" ry="30" fill="#ffe6b4"/><path d="M119 110C119 98 151 98 151 110Q136 132 119 110" fill="#46273a"/><path d="M119 125Q136 132 151 125Q135 155 119 125" fill="#552539"/><path d="M127 134Q135 129 143 134Q135 143 127 134" fill="#ff7770"/></g>
</symbol>
<symbol id="play-car" viewBox="0 0 280 230">
  <ellipse cx="140" cy="210" rx="131" ry="15" fill="#57344740"/>
  <path d="M25 92L50 44Q61 24 93 24H151Q179 24 199 58L219 91L250 99Q270 105 270 142V174Q270 188 249 188H27Q9 188 9 166V125Q9 99 25 92Z" fill="#fb5141" stroke="#ad2835" stroke-width="6"/>
  <path d="M50 93L72 53Q77 46 95 46H114V93ZM132 46H153Q171 46 194 93H132Z" fill="#beefff" stroke="#8e3240" stroke-width="5" stroke-linejoin="round"/>
  <path d="M28 119H209" stroke="#ff9a69" stroke-width="10" stroke-linecap="round"/>
  <rect x="235" y="119" width="32" height="25" rx="10" fill="#fff5a6"/>
  <rect x="209" y="158" width="68" height="24" rx="12" fill="#ffbf3e" stroke="#a44232" stroke-width="4"/>
  <g fill="#423555" stroke="#2b2140" stroke-width="5"><circle cx="69" cy="177" r="37"/><circle cx="203" cy="177" r="37"/></g>
  <g fill="#fff1db" stroke="#ae9ab0" stroke-width="6"><circle cx="69" cy="177" r="18"/><circle cx="203" cy="177" r="18"/></g>
</symbol></defs></svg>`;

export function toyPicture(type, variant = '') {
  return `<svg class="play-toy${variant ? ' ' + variant : ''}" aria-hidden="true"><use href="#play-${type}"/></svg>`;
}

export function toyPark() {
  return `<div class="toy-park" aria-hidden="true">${park}${artwork}</div>`;
}

export function toyIntro() {
  return `${toyPark()}<div class="toy-pair">${toyPicture('bear')}${toyPicture('car')}</div>`;
}
