// db.web.js : version navigateur (localStorage)
const WEB_KEY = 'cityspot_spots';

export const CITIES = ['Casablanca', 'Rabat', 'Marrakech', 'Tanger'];

const SEED = [
  { title: 'Plage Ain Diab', description: 'Coucher de soleil magnifique', city: 'Casablanca', image: '🏖️' },
  { title: 'Mosquée Hassan II', description: 'Monument incontournable', city: 'Casablanca', image: '🕌' },
  { title: 'Café Rico', description: 'Bon thé et wifi gratuit', city: 'Casablanca', image: '☕' },
  { title: 'Tour Hassan', description: 'Site historique', city: 'Rabat', image: '🏛️' },
  { title: 'Kasbah des Oudayas', description: 'Vue panoramique', city: 'Rabat', image: '🌇' },
  { title: 'Jardin Majorelle', description: 'Jardin bleu et calme', city: 'Marrakech', image: '🌳' },
  { title: 'Place Jemaa el-Fna', description: 'Ambiance unique', city: 'Marrakech', image: '🎭' },
  { title: 'Palais Bahia', description: 'Architecture impressionnante', city: 'Marrakech', image: '🕌' },
  { title: 'Cap Spartel', description: 'Phare et mer', city: 'Tanger', image: '⛵' },
  { title: 'Médina de Tanger', description: 'Ruelles et marchands', city: 'Tanger', image: '🛍️' },
];

const load = () => {
  try {
    return JSON.parse(localStorage.getItem(WEB_KEY) || '[]');
  } catch {
    return [];
  }
};

const save = (rows) => localStorage.setItem(WEB_KEY, JSON.stringify(rows));

export async function initDb() {
  // Ajoute les exemples seulement à la toute première ouverture
  if (localStorage.getItem(WEB_KEY) === null) {
    save(SEED.map((s, i) => ({ ...s, id: i + 1, photo: null, favorite: 0 })));
  }
}

export async function getSpots({ city, query }) {
  const q = (query || '').toLowerCase().trim();
  let rows = load();
  if (city && city !== 'Toutes') rows = rows.filter((r) => r.city === city);
  if (q) {
    rows = rows.filter(
      (r) => r.title.toLowerCase().includes(q) || r.city.toLowerCase().includes(q)
    );
  }
  return rows.sort((a, b) => b.favorite - a.favorite || b.id - a.id);
}

export async function addSpot({ title, description, city, image, photo }) {
  const spot = { id: Date.now(), title, description, city, image, photo, favorite: 0 };
  save([spot, ...load()]);
}

export async function updateSpot({ id, title, description, city, image, photo }) {
  save(load().map((r) => (r.id === id ? { ...r, title, description, city, image, photo } : r)));
}

export async function deleteSpot(id) {
  save(load().filter((r) => r.id !== id));
}

export async function toggleFavorite(id, current) {
  save(load().map((r) => (r.id === id ? { ...r, favorite: current ? 0 : 1 } : r)));
}