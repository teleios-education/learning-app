// The doors slide behind the towers so that the chest appears only at ten.
export function treasureGate(open) {
  const door = `<path fill="#975133" d="M101 110V59Q101 13 170 13V110Z"/>
    <path d="M116 32V109M134 22V109M153 18V109" stroke="#693820" stroke-width="4"/>
    <path d="M103 54H162M103 93H162" stroke="#ffc65d" stroke-width="8"/>
    <circle cx="158" cy="73" r="6" fill="#ffdb70" stroke="#693820" stroke-width="2"/>`;
  const tower = `<path d="M62 105V41L56 35V14H68V24H79V14H91V24H102V14H114V35L108 41V105Z"
      fill="#a29ae8" stroke="#46367d" stroke-width="3"/>
    <path d="M62 41H108M64 85H106M85 86V104" fill="none" stroke="#7769c5" stroke-width="4"/>
    <path d="M78 72V59a7 7 0 0 1 14 0V72Z" fill="#403570"/>`;
  return `<svg class="gem-gate ${open?'unlocked':''}" viewBox="0 0 340 118" role="img"
    aria-label="${open?'The treasure gate opens to reveal a treasure chest.':'A closed treasure gate.'}">
    <rect width="340" height="118" fill="#c6ecff"/>
    <path d="M0 56Q48 25 119 83L212 84Q288 28 340 50V118H0Z" fill="#7ace99"/>
    <path d="M0 91Q170 64 340 91V118H0Z" fill="#54b47a"/>
    <path d="M143 89H197L236 118H104Z" fill="#ffdb9c"/>
    <path d="M99 103V64C99 -13 241 -13 241 64V103" fill="#48327d" stroke="#7665bd" stroke-width="10"/>
    <g fill="#ffc442" stroke="#a54c20" stroke-width="3">
      <path d="M136 68V47Q136 33 150 33H190Q204 33 204 47V68Z" fill="#ae512c"/>
      <circle cx="149" cy="62" r="9"/><circle cx="189" cy="61" r="9"/>
      <path d="M158 55L165 47H176L183 55L170 70Z" fill="#69eeff" stroke="#2186ba"/>
      <rect x="134" y="65" width="72" height="33" rx="5" fill="#d26935"/>
      <path d="M137 69H203M146 68V96M194 68V96" stroke="#ffd053" stroke-width="6"/>
      <rect x="163" y="64" width="14" height="16" rx="3"/>
    </g>
    <g fill="#fff39a"><path d="M125 34l3 9 8 3-8 3-3 9-3-9-8-3 8-3Z M212 22l3 9 8 3-8 3-3 9-3-9-8-3 8-3Z"/></g>
    <g class="gem-door">${door}</g><g transform="translate(340 0) scale(-1 1)"><g class="gem-door">${door}</g>${tower}</g>${tower}
    <path fill="#32945d" d="M0 91Q34 61 74 105H0ZM340 91Q306 61 266 105H340Z"/>
  </svg>`;
}
