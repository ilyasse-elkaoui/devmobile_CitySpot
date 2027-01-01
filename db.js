// db.js
import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';

let db = null;

// Web fallback (localStorage) so browser demo works instantly; phone uses real SQLite
const WEB_KEY = 'cityspot_spots';

function webLoad() {
  try {
    return JSON.parse(localStorage.getItem(WEB_KEY) || '[]');
  } catch { return []; }
}
function webSave(rows) {
  localStorage.setItem(WEB_KEY, JSON.stringify(rows));
}

const SEED = [
  { title: 'Plage Ain Diab', description: 'Coucher de soleil magnifique', city: 'Casablanca', image: '🏖️', photo: null },
  { title: 'Mosquée Hassan II', description: 'Monument incontournable', city: 'Casablanca', image: '🕌', photo: null },
  { title: 'Café Rico', description: 'Bon thé et wifi gratuit', city: 'Casablanca', image: '☕', photo: null },
  { title: 'Tour Hassan', description: 'Site historique', city: 'Rabat', image: '🏛️', photo: null },
  { title: 'Kasbah des Oudayas', description: 'Vue panoramique', city: 'Rabat', image: '🌇', photo: null },
  { title: 'Jardin Majorelle', description: 'Jardin bleu et calme', city: 'Marrakech', image: '🌳', photo: null },
  { title: 'Place Jemaa el-Fna', description: 'Ambiance unique', city: 'Marrakech', image: '🎭', photo: null },
  { title: 'Palais Bahia', description: 'Architecture impressionnante', city: 'Marrakech', image: '🕌', photo: null },
  { title: 'Cap Spartel', description: 'Phare et mer', city: 'Tanger', image: '⛵', photo: null },
  { title: 'Médina de Tanger', description: 'Ruelles et marchands', city: 'Tanger', image: '🛍️', photo: null },
];

export async function initDb() {
  if (Platform.OS === 'web') {
    if (webLoad().length === 0) {
      const seeded = SEED.map((s, i) => ({ ...s, id: i + 1, favorite: 0 }));
      webSave(seeded);
    }
    return;
  }

  if (db) return db;
  db = await SQLite.openDatabaseAsync('cityspot.db');
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS spots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      city TEXT NOT NULL,
      image TEXT,
      photo TEXT,
      favorite INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const countRow = await db.getFirstAsync('SELECT COUNT(*) as total FROM spots');
  if (countRow.total === 0) {
    for (const s of SEED) {
      await db.runAsync(
        'INSERT INTO spots (title, description, city, image, photo) VALUES (?, ?, ?, ?, ?)',
        s.title, s.description, s.city, s.image, s.photo
      );
    }
  }
  return db;
}

export async function getSpots({ city, query }) {
  const q = (query || '').toLowerCase().trim();

  if (Platform.OS === 'web') {
    let rows = webLoad();
    if (city && city !== 'Toutes') rows = rows.filter(r => r.city === city);
    if (q) rows = rows.filter(r =>
      (r.title || '').toLowerCase().includes(q) ||
      (r.city || '').toLowerCase().includes(q)
    );
    return rows.sort((a, b) => (b.favorite - a.favorite) || (b.id - a.id));
  }

  let sql = 'SELECT * FROM spots WHERE 1=1';
  const params = [];
  if (city && city !== 'Toutes') { sql += ' AND city = ?'; params.push(city); }
  if (q) {
    sql += ' AND (LOWER(title) LIKE ? OR LOWER(city) LIKE ?)';
    params.push(`%${q}%`, `%${q}%`);
  }
  sql += ' ORDER BY favorite DESC, id DESC';
  return await db.getAllAsync(sql, params);
}

export async function addSpot({ title, description, city, image, photo }) {
  if (Platform.OS === 'web') {
    const rows = webLoad();
    const newRow = { id: Date.now(), title, description, city, image, photo, favorite: 0 };
    webSave([newRow, ...rows]);
    return newRow;
  }
  await db.runAsync(
    'INSERT INTO spots (title, description, city, image, photo) VALUES (?, ?, ?, ?, ?)',
    title, description, city, image, photo
  );
}

export async function updateSpot({ id, title, description, city, image, photo }) {
  if (Platform.OS === 'web') {
    const rows = webLoad().map(r =>
      r.id === id ? { ...r, title, description, city, image, photo } : r
    );
    webSave(rows);
    return;
  }
  await db.runAsync(
    'UPDATE spots SET title = ?, description = ?, city = ?, image = ?, photo = ? WHERE id = ?',
    title, description, city, image, photo, id
  );
}

export async function deleteSpot(id) {
  if (Platform.OS === 'web') {
    webSave(webLoad().filter(r => r.id !== id));
    return;
  }
  await db.runAsync('DELETE FROM spots WHERE id = ?', id);
}

export async function toggleFavorite(id, current) {
  if (Platform.OS === 'web') {
    const rows = webLoad().map(r => r.id === id ? { ...r, favorite: current ? 0 : 1 } : r);
    webSave(rows);
    return;
  }
  await db.runAsync('UPDATE spots SET favorite = ? WHERE id = ?', current ? 0 : 1, id);
}