// Alpha-derived independent SVG crops; the PNG atlas remains unchanged.
const atlasLetters: any[] =[
  {
    "id": 0,
    "char": "P",
    "raw": [
      34,
      0,
      277,
      362
    ],
    "cooked": [
      34,
      362,
      277,
      362
    ]
  },
  {
    "id": 1,
    "char": "r",
    "raw": [
      340,
      0,
      233,
      362
    ],
    "cooked": [
      340,
      362,
      233,
      362
    ]
  },
  {
    "id": 2,
    "char": "o",
    "raw": [
      591,
      0,
      263,
      362
    ],
    "cooked": [
      591,
      362,
      263,
      362
    ]
  },
  {
    "id": 3,
    "char": "f",
    "raw": [
      886,
      0,
      226,
      362
    ],
    "cooked": [
      886,
      362,
      226,
      362
    ]
  },
  {
    "id": 4,
    "char": "o",
    "raw": [
      1127,
      0,
      261,
      362
    ],
    "cooked": [
      1127,
      362,
      261,
      362
    ]
  },
  {
    "id": 5,
    "char": "l",
    "raw": [
      1426,
      0,
      188,
      362
    ],
    "cooked": [
      1426,
      362,
      188,
      362
    ]
  },
  {
    "id": 6,
    "char": "i",
    "raw": [
      1675,
      0,
      141,
      362
    ],
    "cooked": [
      1675,
      362,
      141,
      362
    ]
  },
  {
    "id": 7,
    "char": "o",
    "raw": [
      1858,
      0,
      273,
      362
    ],
    "cooked": [
      1858,
      362,
      273,
      362
    ]
  }
];

// Reuse the original atlas letters in corrected reading order, adding the supplied t states.
const t={id:'t',char:'t',raw:[0,0,234,362],cooked:[0,0,234,362],rawSrc:'https://toastfolio.pages.dev/assets/bread-letters/t-raw.webp',cookedSrc:'https://toastfolio.pages.dev/assets/bread-letters/t-cooked.webp',assetSize:[234,362]};
export const letters: any[] =[atlasLetters[0],atlasLetters[2],atlasLetters[1],t,...atlasLetters.slice(3)];
