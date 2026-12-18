// Iconos en SVG: sin librerías y toman el color del texto.
const PATHS = {
  home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
  flag: 'M5 21V4M5 4h12l-3 4 3 4H5',
  podium: 'M9 21V8h6v13M3 21v-8h6M15 21v-5h6v5M2 21h20',
  wall: 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5',
  panel: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  check: 'M4 12l5 5L20 6',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',
  people: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-6 7-6s7 2 7 6M17 11a3 3 0 000-6M18 15c2.5.5 4 2.500 4 6',
  book: 'M12 6C10 4 7 4 3 5v14c4-1 7-1 9 1 2-2 5-2 9-1V5c-4-1-7-1-9 1zM12 6v14',
  heart: 'M12 20S3 14.500 3 8.500A4.500 4.500 0 0112 6a4.500 4.500 0 019 2.500C21 14.500 12 20 12 20z',
  image: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M16 9.500a1.500 1.500 0 100-3 1.500 1.500 0 000 3z',
  camera: 'M4 8h4l2-3h4l2 3h4v11H4zM12 16.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7z',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 3.5-6 8-6s8 2 8 6',
  exit: 'M10 4H4v16h6M15 8l4 4-4 4M19 12H9',
  gift: 'M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C10 3 6 4 7.5 6.5M12 7c2-4 6-3 4.5-.5',
  calendar: 'M4 6h16v15H4zM4 10h16M8 3v5M16 3v5',
  quiz: 'M12 21a9 9 0 100-18 9 9 0 000 18zM9.5 9.500a2.500 2.500 0 015 .5c0 1.500-2.500 2-2.500 3.500M12 17h.01',
  search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM21 21l-5-5',
  grid: 'M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18',
  letters: 'M2 8h5v8H2zM9.500 8h5v8h-5zM17 8h5v8h-5z',
  link: 'M10 14a4 4 0 005.500 0l3-3a4 4 0 00-5.500-5.500l-1 1M14 10a4 4 0 00-5.500 0l-3 3a4 4 0 005.500 5.500l1-1',
  blank: 'M4 6h16M4 11h4M10 12h5M17 11h3M4 16h16M4 20h9',
  plus: 'M12 5v14M5 12h14',
  hangman: 'M3 21h9M7 21V3h9v4M16 7a2.500 2.500 0 100 5 2.500 2.500 0 000-5zM16 12v4M13 14h6M16 16l-2 3M16 16l2 3',
  shuffle: 'M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5',
}

export default function Icon({ name, size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  )
}
