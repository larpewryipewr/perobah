const paths = {
  coin: '<circle r="21" cx="24" cy="24" fill="#ff9914" stroke="#ffdb42" stroke-width="4"/><circle r="15" cx="24" cy="24" fill="#ffce17" stroke="#ed8b0b" stroke-width="2"/><path fill="#fff49c" d="m24 10 4 9 10 1-7 7 1 10-8-5-8 5 1-10-7-7 10-1Z"/>',
  robot:
    '<g stroke="#14294c" stroke-width="2.6" stroke-linejoin="round"><path fill="#ff4761" d="M16 15Q4 -1 19 6Q26 -7 29 7Q44 1 32 17"/><rect x="1" y="21" width="46" height="14" rx="4" fill="#849ac7"/><rect x="5" y="12" width="38" height="30" rx="10" fill="#effbff"/><path fill="#b9d1eb" stroke="none" d="M7 30Q24 38 41 30Q42 41 31 41H17Q6 41 7 30"/><rect x="9" y="18" width="30" height="15" rx="7" fill="#14294c"/><path fill="#ffa314" d="M17 33L24 28L31 33L24 39Z"/></g><path stroke="#44f7ff" stroke-width="4" stroke-linecap="round" d="M16 24l3 2M32 24l-3 2"/>',
  globe:
    '<circle cx="24" cy="24" r="21" fill="#22caff" stroke="#0f3154" stroke-width="3"/><path fill="#238bfa" d="M4 20Q13 44 43 29A20 20 0 0 1 4 20"/><path fill="#99ed58" d="m8 13 7-6 10-2 2 6-7 4-2 6-5 1-3-4ZM14 26l7-1 7 4-1 5-7 8-3-4-1-6-4-3ZM38 11l-5 1-5 9 3 4 6-1 2 6 4-6-2-9Z"/><path d="M10 19Q13 10 21 9" stroke="white" fill="none" stroke-width="3" stroke-linecap="round"/>',
  blocks:
    '<g stroke="#192e50" stroke-width="2.5" stroke-linejoin="round">' +
    ['#ffac1d', '#37e59f', '#ff5950']
      .map(
        (c, i) =>
          '<g transform="translate(' +
          [1, 23, 12][i] +
          ' ' +
          [23, 23, 3][i] +
          ')"><path d="M0 5 11 0 22 5V18L11 23 0 18Z" fill="' +
          c +
          '"/><path d="M0 5 11 10 22 5 11 0Z" fill="white" fill-opacity=".4"/><path d="M11 10 22 5V18L11 23Z" fill="#1e2049" fill-opacity=".24"/></g>',
      )
      .join('') +
    '</g>',
  shirt: '<path d="M15 5q9 11 18 0L47 13 40 25 36 22V43H12V22L8 25 1 13Z"/>',
  play: '<path d="M9 7Q9 1 15 4L43 21Q47 24 43 27L15 44Q9 47 9 41Z"/>',
  pause: '<path d="M9 6h11v36H9zm19 0h11v36H28Z"/>',
  sound: '<path d="M2 16h9L24 5v38L11 32H2Z"/><path d="M31 16q8 8 0 16M38 9q14 15 0 30" class="l"/>',
  mute: '<path d="M2 16h9L24 5v38L11 32H2Z"/><path d="M32 18l12 12M32 30l12-12" class="l"/>',
  full: '<path d="M6 17V6h11m14 0h11v11m0 14v11H31m-14 0H6V31" class="l"/>',
  help: '<path d="M13 16C13 0 39 2 35 17C33 24 24 21 24 30" class="l" style="stroke-width:7"/><circle cx="24" cy="40" r="4"/>',
  close: '<path d="M11 11l26 26M11 37l26-26" class="l"/>',
  target:
    '<g class="l"><circle cx="24" cy="24" r="16"/><path d="M24 3V14M24 34V45M3 24H14M34 24H45"/></g><circle cx="24" cy="24" r="3"/>',
  jump: '<path d="M5 25 24 4 43 25H31V43H17V25Z"/>',
  swap: '<path d="M5 13h35l-8-8M43 35H8l8 8" class="l"/>',
  egg: '<path d="M24 3C10 3-4 44 24 44S38 3 24 3Z" fill="#fff6cd"/><circle cx="19" cy="26" r="6" fill="#ffad20"/><circle cx="28" cy="18" r="3" fill="#ffad20"/>',
  cloud: '<path d="M11 39C1 39-2 24 9 21 5 9 25 3 30 15 42 13 40 24 40 24 50 28 45 39 37 39Z"/>',
  rotate:
    '<g class="l"><rect x="12" y="4" width="24" height="40" rx="4" transform="rotate(52 24 24)"/><path d="M3 15Q6 2 21 3M43 33Q40 46 27 45"/></g>',
}
export function icon(name) {
  return (
    '<svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">' +
    paths[name].replaceAll(
      'class="l"',
      'fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"',
    ) +
    '</svg>'
  )
}
