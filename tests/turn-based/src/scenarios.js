// The pool of event schedules. Every game has one major, two moderate, and two
// minor events. Turns count from 0 (Year 1 winter) to 19 (Year 5 fall).
// Written compactly: H hurricane, L lightning, F flood, D drought; ! major, + moderate, - minor.

const TYPES = { H: 'hurricane', L: 'lightning', F: 'flood', D: 'drought' };
const STRENGTHS = { '!': 'major', '+': 'moderate', '-': 'minor' };

const POOL = {
  'PINE-01': '3H- 6L+ 9D- 11H! 15F+',
  'PINE-02': '2L- 5D+ 7H- 10L+ 15H!',
  'PINE-03': '3F- 5L+ 7H+ 11F! 18H-',
  'PINE-04': '2L- 5D+ 7H+ 11F! 18L-',
  'PINE-05': '3H- 5F+ 9L+ 14D! 19H-',
  'PINE-06': '1F- 5L+ 7H+ 13D! 18L-',
  'PINE-07': '3H+ 6L- 9F+ 15H! 17F-',
  'PINE-08': '2L- 7H+ 9D+ 13F! 18L-',
  'PINE-09': '2L- 7F! 10D+ 15H+ 18L-',
  'PINE-10': '1D- 3H+ 9L- 10D! 14L+',
  'PINE-11': '2H- 5L+ 7F+ 11H! 17L-',
  'PINE-12': '3F- 6L+ 9L+ 14H! 19H-',
  'PINE-13': '2D- 6L+ 9D+ 11F! 18H-',
  'PINE-14': '3H+ 6L- 9D! 14L+ 18F-',
  'PINE-15': '1L- 7H+ 10D- 13L+ 15H!',
  'PINE-16': '2L- 5D+ 7F! 11H+ 17L-',
  'PINE-17': '2L- 6F+ 10H! 14L+ 17D-',
  'PINE-18': '2H- 5D+ 9L- 11H+ 15F!',
  'PINE-19': '3H- 6L+ 9F! 14H+ 17D-',
  'PINE-20': '1F- 7H+ 9L+ 13D! 19H-',
};

function parse(text) {
  return text.split(' ').map((item) => {
    const [, turn, type, strength] = item.match(/^(\d+)([HLFD])([!+-])$/);
    return { turn: Number(turn), type: TYPES[type], strength: STRENGTHS[strength] };
  });
}

export const SCENARIOS = Object.entries(POOL).map(([code, text]) => ({ code, events: parse(text) }));
