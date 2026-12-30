/*
  PUBLIC ROSTER, copied from the artist pages on brightears.io on 26 December 2026.
  Only what the public can already read there: name, act and genres, in the order the page lists them.
  hold: true keeps an artist out of the suggestions. photo: true means there is a small portrait in img/artists/.
*/
(function (root) {
const ARTISTS = [
  {"id": "dj-joyyly", "name": "Joyyly", "acts": ["dj"], "genres": ["Deep House", "Nu Disco", "Organic House", "Chillout"], "photo": true},
  {"id": "dj-rabbitdisco", "name": "RabbitDisco", "acts": ["dj"], "genres": ["Nu Disco", "Indie Dance"], "photo": true},
  {"id": "dj-fen", "name": "DJ Fen", "acts": ["dj"], "genres": ["Deep House", "Tech House", "Afro House", "Nu Disco", "Disco House", "Funk", "R&B", "Hip-Hop", "Latin"], "photo": true},
  {"id": "dj-yui-truluv", "name": "Yui Truluv", "acts": ["dj"], "genres": ["Nu Disco", "Disco House", "Deep House", "Tech House", "Commercial", "Hip-Hop", "R&B", "Funky", "Latin", "Reggaeton"], "photo": true},
  {"id": "dj-april", "name": "April", "acts": ["dj"], "genres": ["EDM", "Top 40", "House", "Tech House", "Soulful House", "Open Format"], "photo": true},
  {"id": "dj-benji", "name": "Benji", "acts": ["dj"], "genres": ["Afro House", "Organic House", "Soulful House", "Deep House", "Nu Disco"], "photo": true},
  {"id": "dj-camilo", "name": "Camilo", "acts": ["dj", "percussion"], "genres": ["Salsa", "Latin", "Tropical", "Afro-Latin", "World Music"], "photo": true},
  {"id": "dj-dj-enjoy", "name": "DJ Enjoy", "acts": ["dj"], "genres": ["House", "Uplifting House"], "photo": true},
  {"id": "dj-dj-furry", "name": "DJ Furry", "acts": ["dj"], "genres": ["House", "Commercial", "Open Format"], "photo": true},
  {"id": "dj-ize", "name": "DJ Ize", "acts": ["dj"], "genres": ["R&B", "Hip-Hop", "80s", "90s", "Soul"], "photo": true},
  {"id": "dj-nun", "name": "DJ Nun", "acts": ["dj"], "genres": ["Funky", "Groovy", "Disco House", "Thai", "80s", "90s", "2000s"], "photo": true},
  {"id": "dj-dj-pound", "name": "DJ Pound", "acts": ["dj"], "genres": ["Deep House", "Funky House", "Tech House", "House Remix", "R&B", "Hip-Hop", "Thai", "Open Format"], "photo": true},
  {"id": "dj-ekception", "name": "Ekception", "acts": ["dj"], "genres": ["House", "UK Garage", "Disco", "Boogie & Funk", "Electronica", "Indie", "Thai Remixes"], "photo": true},
  {"id": "dj-eskay-da-real", "name": "Eskay Da Real", "acts": ["dj"], "genres": ["Hip-Hop", "R&B", "Afro House", "Pop", "House", "Electro", "Latino", "Open Format"], "photo": true},
  {"id": "dj-funktastic", "name": "Funktastic", "acts": ["dj"], "genres": ["R&B", "Hip-Hop", "Afrobeats", "Neo-Soul", "Open Format", "Turntablism"], "photo": true},
  {"id": "dj-hvngyvk", "name": "Hongyok", "acts": ["dj"], "genres": ["House", "Afro House", "Tech House"], "photo": true},
  {"id": "dj-izaar", "name": "Izaar", "acts": ["dj"], "genres": ["Deep House", "Soulful House", "Organic House"], "photo": true},
  {"id": "dj-krit", "name": "Krit", "acts": ["dj"], "genres": ["Nu Disco", "House", "R&B", "Hip-Hop", "Pop"], "photo": true},
  {"id": "dj-kurrypup", "name": "Kurrypup", "acts": ["dj"], "genres": ["House", "Disco", "Nu Disco", "Balearic", "Indie Dance"], "photo": true},
  {"id": "dj-linze", "name": "Linze", "acts": ["dj"], "genres": ["Pop & Dance", "Thai Pop", "K-Pop", "Open Format", "Techno", "EDM"], "photo": true},
  {"id": "dj-lupo", "name": "Lupo", "acts": ["dj"], "genres": ["Nu Disco", "Indie Dance", "House", "Organic House", "Classic House", "Progressive", "Tech House"], "photo": true},
  {"id": "dj-manymaur", "name": "Manymaur", "acts": ["dj"], "genres": ["House", "Tech House", "Afro House", "Commercial"], "photo": true},
  {"id": "dj-mizuyo", "name": "Mizuyo", "acts": ["dj"], "genres": ["Funk", "Disco", "Latin", "World Fusion"], "photo": true},
  {"id": "dj-morgan", "name": "Morgan", "acts": ["dj"], "genres": ["House", "Global Grooves"], "photo": true},
  {"id": "dj-riot-hunt", "name": "Riot Hunt", "acts": ["dj"], "genres": ["Arabic Disco", "Soulful House", "Hip-Hop", "R&B", "Edits"], "photo": true},
  {"id": "dj-scotty-b", "name": "Scotty B", "acts": ["dj"], "genres": ["Open Format", "Nu Disco"], "photo": true},
  {"id": "dj-sir-i-sax", "name": "Sir i Sax", "acts": ["sax", "percussion"], "genres": ["Saxophone", "Flute", "Bongos", "Live with DJ"], "photo": true},
  {"id": "dj-sweetheart", "name": "SweetHeatt", "acts": ["dj"], "genres": ["Techno", "House", "Disco", "Funky House", "Dubstep"], "photo": true},
  {"id": "dj-t-gecko", "name": "T-Gecko", "acts": ["dj"], "genres": ["Organic House", "Deep House", "Afro House"], "photo": true},
  {"id": "dj-tohmo", "name": "Tohmo", "acts": ["dj"], "genres": ["Hip-Hop", "R&B", "Lounge", "Chillout"], "photo": true},
  {"id": "dj-tom-fkg", "name": "Tom FKG", "acts": ["dj"], "genres": ["Nu Disco", "Funky House", "Soulful House", "Deep House"], "photo": true},
  {"id": "dj-trees", "name": "TREEs", "acts": ["dj"], "genres": ["House", "Afro House", "Melodic Afro"], "photo": true},
  {"id": "dj-ufo", "name": "UFO", "acts": ["dj"], "genres": ["Afro House", "Organic House", "Commercial"], "photo": true},
  {"id": "dj-vita", "name": "Vita", "acts": ["dj"], "genres": ["Open Format", "Pop", "K-Pop", "R&B"], "photo": true},
  {"id": "dj-zara-gift", "name": "Zara Gift", "acts": ["dj"], "genres": ["House", "Progressive", "Bass House", "Future Rave", "Hip-Hop", "Trap", "Melodic Techno"], "photo": true},
  {"id": "kozy-kui", "name": "Kozy Kui", "acts": ["saxdj"], "genres": ["Jazz", "Soul & Motown", "Bossa nova", "Thai pop", "House", "Disco & funk"], "photo": false},
  {"id": "mark-henderson", "name": "Mark Henderson", "acts": ["dj"], "genres": ["House", "Soulful House", "Deep House", "Nu Disco", "Afro House", "Disco & funk"], "photo": false},
  {"id": "koladas", "name": "KOLADAS", "acts": ["dj"], "genres": ["House", "Deep House", "Nu Disco", "Indie Dance", "Tech House", "Afro House"], "photo": false},
  {"id": "yasuke-dj", "name": "YASUKE_DJ", "acts": ["dj"], "genres": ["Afro House", "Tech House", "Deep House", "House", "Latin", "R&B"], "photo": false, "hold": true},
  {"id": "atta", "name": "ATTA", "acts": ["dj"], "genres": ["Deep House", "House", "Nu Disco", "Lounge / downtempo", "Tech House", "Indie Dance"], "photo": false, "hold": true},
  {"id": "yusa", "name": "Yusa", "acts": ["violin"], "genres": ["Classical", "Thai pop", "Acoustic pop"], "photo": false},
  {"id": "marco-monti", "name": "Marco Monti", "acts": ["guitar"], "genres": ["Acoustic pop", "Rock", "Latin", "Reggae", "Jazz", "Hip-hop & R&B"], "photo": false},
];
if (typeof module !== "undefined" && module.exports) module.exports = ARTISTS; else root.ARTISTS = ARTISTS;
})(typeof window !== "undefined" ? window : globalThis);
