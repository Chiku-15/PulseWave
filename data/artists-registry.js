// =========================================================
// PULSEWAVE — REGISTRY ARTIS AKTIF & PAPAN VOTING NEXT ARTIST
// Tambah artis pemenang voting ke ARTISTS_DROPDOWN di bawah ini
// =========================================================
window.PULSEWAVE_DATA = window.PULSEWAVE_DATA || {};

const ARTISTS_DROPDOWN = [
  { id: 'treasure', name: 'TREASURE', fandom: 'Teume • YouTube Live', emoji: '💎', soon: false },
];

const INITIAL_ARTIST_VOTE_POOL = [
  { id: 'aespa', name: 'aespa', agency: 'SM Entertainment', baseVotes: 0 },
  { id: 'ateez', name: 'ATEEZ', agency: 'KQ Entertainment', baseVotes: 0 },
  { id: 'babymonster', name: 'BABYMONSTER', agency: 'YG Entertainment', baseVotes: 0 },
  { id: 'bigbang', name: 'BIGBANG', agency: 'YG Entertainment', baseVotes: 0 },
  { id: 'blackpink', name: 'BLACKPINK', agency: 'YG Entertainment', baseVotes: 0 },
  { id: 'boynextdoor', name: 'BOYNEXTDOOR', agency: 'HYBE (KOZ)', baseVotes: 0 },
  { id: 'bts', name: 'BTS', agency: 'HYBE (BIGHIT)', baseVotes: 0 },
  { id: 'enhypen', name: 'ENHYPEN', agency: 'HYBE (BELIFT)', baseVotes: 0 },
  { id: 'exo', name: 'EXO', agency: 'SM Entertainment', baseVotes: 0 },
  { id: 'gidle', name: '(G)I-DLE', agency: 'Cube Entertainment', baseVotes: 0 },
  { id: 'hearts2hearts', name: 'Hearts2Hearts', agency: 'SM Entertainment', baseVotes: 0 },
  { id: 'illit', name: 'ILLIT', agency: 'HYBE (BELIFT)', baseVotes: 0 },
  { id: 'itzy', name: 'ITZY', agency: 'JYP Entertainment', baseVotes: 0 },
  { id: 'ive', name: 'IVE', agency: 'STARSHIP Entertainment', baseVotes: 0 },
  { id: 'lesserafim', name: 'LE SSERAFIM', agency: 'HYBE (SOURCE)', baseVotes: 0 },
  { id: 'nctdream', name: 'NCT DREAM', agency: 'SM Entertainment', baseVotes: 0 },
  { id: 'newjeans', name: 'NewJeans', agency: 'HYBE (ADOR)', baseVotes: 0 },
  { id: 'nmixx', name: 'NMIXX', agency: 'JYP Entertainment', baseVotes: 0 },
  { id: 'riize', name: 'RIIZE', agency: 'SM Entertainment', baseVotes: 0 },
  { id: 'seventeen', name: 'SEVENTEEN', agency: 'HYBE (PLEDIS)', baseVotes: 0 },
  { id: 'straykids', name: 'Stray Kids', agency: 'JYP Entertainment', baseVotes: 0 },
  { id: 'tws', name: 'TWS', agency: 'HYBE (PLEDIS)', baseVotes: 0 },
  { id: 'twice', name: 'TWICE', agency: 'JYP Entertainment', baseVotes: 0 },
  { id: 'txt', name: 'TOMORROW X TOGETHER', agency: 'HYBE (BIGHIT)', baseVotes: 0 },
  { id: 'zerobaseone', name: 'ZEROBASEONE', agency: 'WAKEONE', baseVotes: 0 },
];

window.PULSEWAVE_DATA.ARTISTS_DROPDOWN = ARTISTS_DROPDOWN;
window.PULSEWAVE_DATA.INITIAL_ARTIST_VOTE_POOL = INITIAL_ARTIST_VOTE_POOL;
