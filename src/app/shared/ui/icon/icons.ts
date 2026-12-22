export interface IconDef {
  viewBox: string;
  /** `fill`: relleno sólido. `stroke`: trazo de 2px, sin relleno. */
  kind: 'fill' | 'stroke';
  paths: readonly string[];
}

// Todos de trazo (24x24, trazo 2, extremos redondeados), al estilo del portfolio.
export const ICONS = {
  menu: { viewBox: '0 0 24 24', kind: 'stroke', paths: ['M4 12h16M4 6h16M4 18h16'] },
  check: { viewBox: '0 0 24 24', kind: 'stroke', paths: ['M20 6 9 17l-5-5'] },
  x: { viewBox: '0 0 24 24', kind: 'stroke', paths: ['M18 6 6 18M6 6l12 12'] },
  plus: { viewBox: '0 0 24 24', kind: 'stroke', paths: ['M5 12h14M12 5v14'] },
  refresh: {
    viewBox: '0 0 24 24',
    kind: 'stroke',
    paths: [
      'M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8',
      'M21 3v5h-5',
      'M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16',
      'M8 16H3v5',
    ],
  },
  trash: {
    viewBox: '0 0 24 24',
    kind: 'stroke',
    paths: [
      'M3 6h18',
      'M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6',
      'M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2',
    ],
  },
  edit: {
    viewBox: '0 0 24 24',
    kind: 'stroke',
    paths: ['M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z'],
  },
  play: { viewBox: '0 0 24 24', kind: 'stroke', paths: ['M5 3l14 9-14 9V3z'] },
  'chevron-down': { viewBox: '0 0 24 24', kind: 'stroke', paths: ['m6 9 6 6 6-6'] },
  'chevron-right': { viewBox: '0 0 24 24', kind: 'stroke', paths: ['m9 18 6-6-6-6'] },
  'chevron-left': { viewBox: '0 0 24 24', kind: 'stroke', paths: ['m15 18-6-6 6-6'] },
  filter: {
    viewBox: '0 0 24 24',
    kind: 'stroke',
    paths: [
      'M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z',
    ],
  },
  'arrow-left': { viewBox: '0 0 24 24', kind: 'stroke', paths: ['m12 19-7-7 7-7', 'M19 12H5'] },
  copy: {
    viewBox: '0 0 24 24',
    kind: 'stroke',
    paths: [
      'M10 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2z',
      'M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2',
    ],
  },
  download: {
    viewBox: '0 0 24 24',
    kind: 'stroke',
    paths: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'm7 10 5 5 5-5', 'M12 15V3'],
  },
  alert: {
    viewBox: '0 0 24 24',
    kind: 'stroke',
    paths: [
      'm21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3',
      'M12 9v4',
      'M12 17h.01',
    ],
  },
  info: {
    viewBox: '0 0 24 24',
    kind: 'stroke',
    paths: ['M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20', 'M12 16v-4', 'M12 8h.01'],
  },
  clock: {
    viewBox: '0 0 24 24',
    kind: 'stroke',
    paths: ['M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20', 'M12 6v6l4 2'],
  },
  inbox: {
    viewBox: '0 0 24 24',
    kind: 'stroke',
    paths: [
      'M22 12h-6l-2 3h-4l-2-3H2',
      'M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z',
    ],
  },
  more: { viewBox: '0 0 24 24', kind: 'stroke', paths: ['M12 5h.01', 'M12 12h.01', 'M12 19h.01'] },
  'arrow-up': { viewBox: '0 0 24 24', kind: 'stroke', paths: ['m5 12 7-7 7 7', 'M12 19V5'] },
  'arrow-down': { viewBox: '0 0 24 24', kind: 'stroke', paths: ['M12 5v14', 'm19 12-7 7-7-7'] },
  search: {
    viewBox: '0 0 24 24',
    kind: 'stroke',
    paths: ['m21 21-4.34-4.34', 'M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0z'],
  },
  pause: {
    viewBox: '0 0 24 24',
    kind: 'stroke',
    paths: [
      'M15 4h2a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z',
      'M7 4h2a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z',
    ],
  },
  repeat: {
    viewBox: '0 0 24 24',
    kind: 'stroke',
    paths: [
      'm17 2 4 4-4 4',
      'M3 11v-1a4 4 0 0 1 4-4h14',
      'm7 22-4-4 4-4',
      'M21 13v1a4 4 0 0 1-4 4H3',
    ],
  },
  metronome: {
    viewBox: '0 0 24 24',
    kind: 'stroke',
    paths: [
      'M12 11.4V9.1',
      'm12 17 6.59-6.59',
      'm15.05 5.7-.218-.691a3 3 0 0 0-5.663 0L4.418 19.695A1 1 0 0 0 5.37 21h13.253a1 1 0 0 0 .951-1.31L15.05 5.7',
      'M12 17h.01',
    ],
  },
  upload: {
    viewBox: '0 0 24 24',
    kind: 'stroke',
    paths: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'm17 8-5-5-5 5', 'M12 3v12'],
  },
  music: {
    viewBox: '0 0 24 24',
    kind: 'stroke',
    paths: [
      'M9 18V5l12-2v13',
      'M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
      'M21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
    ],
  },
  volume: {
    viewBox: '0 0 24 24',
    kind: 'stroke',
    paths: [
      'M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z',
      'M16 9a5 5 0 0 1 0 6',
      'M19.364 18.364a9 9 0 0 0 0-12.728',
    ],
  },
  'skip-back': {
    viewBox: '0 0 24 24',
    kind: 'stroke',
    paths: ['M19 20 9 12l10-8v16z', 'M5 19V5'],
  },
  minus: {
    viewBox: '0 0 24 24',
    kind: 'stroke',
    paths: ['M5 12h14'],
  },
  'chevron-up': {
    viewBox: '0 0 24 24',
    kind: 'stroke',
    paths: ['m18 15-6-6-6 6'],
  },
  'volume-x': {
    viewBox: '0 0 24 24',
    kind: 'stroke',
    paths: [
      'M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z',
      'm22 9-6 6',
      'm16 9 6 6',
    ],
  },
  timer: {
    viewBox: '0 0 24 24',
    kind: 'stroke',
    paths: ['M10 2h4', 'm12 14 3-3', 'M21 14a9 9 0 1 1-18 0 9 9 0 0 1 18 0z'],
  },
  star: {
    viewBox: '0 0 24 24',
    kind: 'stroke',
    paths: [
      'M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z',
    ],
  },
  flame: {
    viewBox: '0 0 24 24',
    kind: 'stroke',
    paths: [
      'M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z',
    ],
  },
} as const satisfies Record<string, IconDef>;

export type IconName = keyof typeof ICONS;
