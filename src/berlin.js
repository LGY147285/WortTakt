// A small two-part Berlin streetscape. All coordinates are in the two view boxes.
const Berlin = (() => {
  const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
  function cloud(x, y, k = 1) {
    return `<g transform="translate(${x} ${y}) scale(${k})">
     <path fill="#e3eeff" d="M0 22Q1 15 12 15C11 4 25 1 31 9C40-8 63-1 62 13C71 10 78 15 78 20L92 22Z"/>
     <path stroke="#d0e3ff" fill="none" stroke-width="1.4" d="M26 26h31m6 0h8"/></g>`;
  }
  function birds(x, y, k = 1) {
    return `<path transform="translate(${x} ${y}) scale(${k})" stroke="#557fb5" stroke-width="1.7" stroke-linecap="round" fill="none" d="M0 6q6 0 9 5q1-6 7-8M25-8q5-1 8 3q1-5 5-6M24 14q4-1 6 2q1-4 5-5"/>`;
  }
  function tree(x, y, k, light = false) {
    return `<g transform="translate(${x} ${y}) scale(${k})">
     <path fill="${light ? '#a3c6fa' : '#6599e6'}" d="M0-3Q-15-1-15-16Q-24-26-12-37Q-14-49-5-50C9-62 18-49 15-40Q23-31 17-23C24-12 13 0 0-3Z"/>
     <path fill="${light ? '#7daff2' : '#477fd4'}" d="M0-3Q-9-2-14-11Q-8-8-3-19Q2-14 6-30Q12-26 16-38Q23-30 17-23Q23-7 0-3Z"/>
     <path fill="none" stroke="${light ? '#5487cc' : '#285eae'}" stroke-width="1.8" d="M1 11v-51m0 20l-10-11M1-12l12-14M1-28l6-9"/></g>`;
  }
  function skyline(x, y, flipped = false) {
    return `<g transform="translate(${x} ${y}) scale(${flipped ? -1 : 1} 1)">${repeat(13, (i) => {
      const h = [47, 98, 78, 100, 91, 66, 42, 76, 33, 46, 33, 24, 15][i];
      return `<g transform="translate(${i * 24} -${h})"><path fill="${i % 2 ? '#ebf3ff' : '#dfeeff'}" d="M0 0h6v-6h12v6h10v${h + 6}H0z"/>
      <path stroke="#cbdffc" stroke-width="3.5" stroke-dasharray="3 4" d="M5 6v${h - 7}M12 6v${h - 7}M19 6v${h - 7}"/></g>`;
    })}</g>`;
  }
  function lamp(x, y, k = 1) {
    return `<g transform="translate(${x} ${y}) scale(${k})">
     <path fill="#4672b2" d="M-4 0h8l-2-11H1v-51h-2v51h-1zM-7-69L0-78L7-69Z"/>
     <path fill="#ffdc82" stroke="#4672b2" stroke-width="1.5" d="M-5-69H5L3-60h-6z"/></g>`;
  }
  const arch = `<g transform="translate(37 102)">
    <path fill="#d6e6ff" d="M-50 45h248v64H-50z"/>
    <path fill="#a5c4f3" d="M-50 43h248v5H-50zM-50 56h250v4H-50z"/>
    ${repeat(13, (i) => `<path fill="#7aa4e5" d="M${i * 19 - 49} 68h11v35h-11z"/>`)}
    <path fill="#f2f7ff" d="M4 17h156v90H4z"/>
    <path fill="#abc8f2" d="M1 20h163v79H1z"/>
    ${repeat(5, (i) => `<path fill="#709eDE" d="M${i * 29 + 13} 39h22v61h-22z"/>`)}
    ${repeat(
      6,
      (i) => `<g transform="translate(${i * 29 + 2} 0)">
      <path fill="#eaf3ff" stroke="#7ea5df" stroke-width="1" d="M2 35h11l1 62H1z"/>
      <path fill="#a3c2ef" d="M9 36h4l1 61H9z"/>
      <path stroke="#b5d0f7" d="M4 37v58M7 37v58"/>
      <path fill="#f8fbff" stroke="#759fde" d="M-2 32h19v4H-2zM0 97h15v5H0z"/>
      <path fill="#608fdb" d="M0 36h15v3H0z"/>
      </g>`
    )}
    <path fill="#e0edff" stroke="#7ba6e6" d="M-4 10h172v23H-4zM2-1h160v12H2zM19-7h126v6H19z"/>
    <path fill="#8fb2e9" d="M-6 9h176v4H-6zM-8 16h180v3H-8zM-5 29h174v4H-5zM0-2h164v2H0z"/>
    <path stroke="#98bbee" stroke-width="7" stroke-dasharray="4 4" d="M0 24h166"/>
    <path stroke="#aac9f4" stroke-width="6" stroke-dasharray="10 3" d="M5 5h154"/>
    <path fill="#709bde" d="M-5 102h176v6H-5zM54-13h56v6H54z"/>
    <g fill="#467cc2" transform="translate(82 -14)">
      <path d="M-28 0h56v-3h-56zM-6-5l4-18-9-9 9 4 2-5 3 5 10-4-10 10 4 17z"/>
      <circle cy="-23" r="3"/><path stroke="#467cc2" d="M8-5v-30m-3 3h6"/>
      ${[-21, -12, 11, 20].map((x, i) => `<g transform="translate(${x} ${i === 0 || i === 3 ? 0 : -2})"><path d="M-4-3l1-8-2-4 2-5 1 2 3-1 3 5-2 4 2 7H2L0-9-2-3Z"/></g>`).join('')}
    </g>
    </g>`;
  const left = `<svg class="city left" aria-hidden="true" viewBox="0 0 330 213">
    ${cloud(-32, 24, 1.05)}${cloud(168, 66, 0.8)}${birds(220, 24, 0.84)}${skyline(-17, 209)}
    <path stroke="#799bcf" stroke-width="1.6" d="M13 144V73"/>
    <path fill="#364668" d="M14 74c11-4 17 6 30 1v7c-13 5-19-5-30-1z"/>
    <path fill="#f26961" d="M14 81c11-4 17 6 30 1v7c-13 5-19-5-30-1z"/>
    <path fill="#ffcb58" d="M14 88c11-4 17 6 30 1v7c-13 5-19-5-30-1z"/>
    ${arch}${tree(228, 202, 0.96, true)}${tree(257, 209, 0.82, true)}${tree(281, 207, 0.46, true)}
    ${tree(4, 206, 1.28)}${tree(29, 207, 0.74, true)}${tree(218, 207, 0.7)}
    ${lamp(60, 211, 0.72)}${lamp(190, 211, 0.72)}
    <path fill="#5087d8" d="M0 195q10-10 22 3 12-7 18 3 12-5 17 9h124q6-10 15-5 6-13 20-5 7-9 15 0 10-5 14 9h54l30 4H0z"/>
    <path stroke="#abc9f3" stroke-width="3" d="M48 208h139m-100-4h61"/></svg>`;
  const tower = `<g transform="translate(203 0)">
    <path fill="#c1d8f8" d="M-3 77h6l6 160H-9z"/>
    <path fill="#7ca8e2" d="M1 78h2l6 159H2z"/>
    <path stroke="#6c95ce" stroke-width="2" d="M0 4v80"/>
    <path stroke="#eb756b" stroke-width="3.5" stroke-dasharray="6 5" d="M0 10v49"/>
    <path fill="#6392d4" d="M-4 53h8v22h-8zM-8 61H8v3H-8zM-7 55H7v2H-7z"/>
    <circle cy="86" r="19" fill="#bad4f8" stroke="#6797d5"/>
    <path fill="#84afe6" d="M3 68a18.5 18.5 0 1 1-15 32Q11 94 3 68"/>
    <path fill="#4477bf" d="M-19 83q19 3 38 0v5q-19 4-38 0z"/>
    <path stroke="#edf6ff" fill="none" d="M-16 80q16 3 32 0M-17 91q17 5 34 0m-29-6v4m6-4v5m7-5v5m7-5v5m6-6v5"/>
    <rect x="-7" y="108" width="14" height="3" fill="#6392d4"/></g>`;
  const tram = `<g transform="translate(91 181)">
    <path fill="#6597da" d="M-12 16h282v41H-12z"/>
    ${repeat(7, (i) => `<path fill="#e2eeff" stroke="#477cbd" stroke-width="2" d="M${i * 43 - 8} 58v-5a18 18 0 0 1 36 0v5z"/>`)}
    <path fill="#426eb3" d="M-13 17h280v5H-13zM-13 28h280v3H-13z"/>
    <path fill="#accbf6" d="M-13 22h280v5H-13z"/>
    <path stroke="#507bb1" stroke-width="1.5" fill="none" d="M62-8l9-8-13-4h17M-23-20h280M32 18v-40m125 40v-40"/>
    ${repeat(
      3,
      (i) => `<g transform="translate(${i * 86} 0)">
    <rect x="7" y="14" width="67" height="5" rx="2" fill="#435d88"/>
    <path fill="#ffcc53" stroke="#db9638" stroke-width=".8" d="M2 15V6L7-5Q8-8 12-8H78Q84-8 84-3v18Z"/>
    <path fill="#4168a0" d="M3 6l5-11h6V6Z"/>
    ${repeat(6, (j) => `<rect fill="#557cae" x="${17 + j * 11}" y="-5" width="8" height="11" rx="1"/>`)}
    <path fill="#e3a53b" d="M2 12h82v3H2z"/><path stroke="#a97831" stroke-width=".8" fill="none" d="M26 15V-6h12v21m21 0V-6h12v21"/>
    </g>`
    )}
    </g>`;
  const right = `<svg class="city right" aria-hidden="true" viewBox="0 0 330 232">
    <circle cx="260" cy="86" r="29" fill="#ffda75"/>${cloud(258, 89, 0.9)}${cloud(66, 109, 0.68)}${birds(106, 67, 0.84)}
    ${skyline(333, 228, true)}${tower}
    <path fill="#aecbf4" d="M101 196v-53h11v-8h19v61m7 0v-72h28v72m73 0v-67h27v67m13 0v-80h31v80z"/>
    <path stroke="#e6f1ff" stroke-width="3" stroke-dasharray="5 3" d="M116 140v46m8-46v46m19-56v53m8-53v53m8-53v53m86-49v54m8-54v54m8-54v54m25-68v71m8-71v71m8-71v71"/>
    ${tree(153, 208, 1, true)}${tree(72, 223, 0.8, true)}${tram}
    ${tree(327, 222, 1.6)}${tree(287, 225, 0.92, true)}${tree(311, 225, 0.7)}
    ${tree(84, 226, 0.81)}${tree(51, 228, 0.61, true)}${tree(111, 230, 0.55, true)}
    <path fill="#598ee0" d="M2 232l36-4q7-9 18-4 10-12 24 0 12-8 24 0 11-4 22 8zM245 232q7-13 18-7 8-12 20-7 12-11 22-3 14-12 25-7v24z"/></svg>`;
  return left + right;
})();
