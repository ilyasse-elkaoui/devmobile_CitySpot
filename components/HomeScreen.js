// components/HomeScreen.js
import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, ScrollView, Pressable, ActivityIndicator,
  TextInput, Image, StyleSheet,
} from 'react-native';
import WeatherCard from './WeatherCard';
import SpotFormModal from './SpotFormModal';
import {
  initDb, getSpots, addSpot, updateSpot, deleteSpot, toggleFavorite,
} from '../db';

const VILLES = {
  Toutes:     null,
  Casablanca: { lat: 33.57, lon: -7.59 },
  Rabat:      { lat: 34.02, lon: -6.84 },
  Marrakech:  { lat: 31.63, lon: -8.00 },
  Tanger:     { lat: 35.76, lon: -5.83 },
};

export default function HomeScreen() {
  const [ville, setVille] = useState('Toutes');
  const [query, setQuery] = useState('');
  const [meteo, setMeteo] = useState(null);
  const [loadingMeteo, setLoadingMeteo] = useState(false);
  const [errorMeteo, setErrorMeteo] = useState(null);

  const [spots, setSpots] = useState([]);
  const [loadingSpots, setLoadingSpots] = useState(true);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingSpot, setEditingSpot] = useState(null);

  useEffect(() => { initDb(); }, []);

  useEffect(() => {
    if (ville === 'Toutes') { setMeteo(null); setLoadingMeteo(false); return; }
    chargerMeteo();
  }, [ville]);

  useEffect(() => { chargerSpots(); }, [ville, query]);

  const chargerMeteo = async () => {
    setLoadingMeteo(true);
    setErrorMeteo(null);
    try {
      const { lat, lon } = VILLES[ville];
      const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
        `&current=temperature_2m,wind_speed_10m,weather_code`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Erreur réseau');
      const data = await response.json();
      setMeteo(data.current);
    } catch {
      setErrorMeteo('Météo indisponible');
    } finally {
      setLoadingMeteo(false);
    }
  };

  const chargerSpots = async () => {
    setLoadingSpots(true);
    try {
      await initDb();
      setSpots(await getSpots({ city: ville, query }));
    } finally {
      setLoadingSpots(false);
    }
  };

  const handleSave = async (title, description, image, photo) => {
    if (editingSpot) {
      await updateSpot({ id: editingSpot.id, title, description, city: editingSpot.city, image, photo });
    } else {
      const city = ville === 'Toutes' ? 'Casablanca' : ville;
      await addSpot({ title, description, city, image, photo });
    }
    setModalVisible(false);
    await chargerSpots();
  };

  return (
    <View style={styles.container}>
      {/* Header Instagram-like */}
      <View style={styles.header}>
        <Text style={styles.brand}>🌍 CitySpot</Text>
        <Pressable style={styles.publishBtn}
          onPress={() => { setEditingSpot(null); setModalVisible(true); }}>
          <Text style={styles.publishTxt}>+ Publier</Text>
        </Pressable>
      </View>

      {/* Filtres villes horizontaux — hauteur FIXE pour éviter le bug web */}
      <View style={{ height: 46 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}>
          {Object.keys(VILLES).map((v) => (
            <Pressable key={v} onPress={() => setVille(v)}
              style={[styles.chip, ville === v && styles.chipActive]}>
              <Text style={[styles.chipTxt, ville === v && styles.chipTxtActive]}>{v}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Recherche */}
      <TextInput
        style={styles.search}
        placeholder="Rechercher un lieu, une ville..."
        value={query}
        onChangeText={setQuery}
      />

      {/* Météo (seulement si ville choisie) */}
      {ville !== 'Toutes' && (
        <WeatherCard ville={ville} meteo={meteo}
          loading={loadingMeteo} error={errorMeteo} />
      )}

      {/* Feed */}
      {loadingSpots ? (
        <ActivityIndicator size="large" color="#1F4E79" style={{ marginTop: 30 }} />
      ) : spots.length === 0 ? (
        <Text style={styles.vide}>Aucun spot trouvé.</Text>
      ) : (
        <FlatList
          data={spots}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ paddingBottom: 40 }}
          renderItem={({ item }) => (
            <View style={styles.card}>
              {item.photo ? (
                <Image source={{ uri: item.photo }} style={styles.photo} />
              ) : (
                <View style={styles.photoPlaceholder}>
                  <Text style={{ fontSize: 56 }}>{item.image || '📍'}</Text>
                </View>
              )}
              <View style={styles.cardBody}>
                <View style={styles.rowBetween}>
                  <Text style={styles.cityBadge}>📍 {item.city}</Text>
                  <Pressable onPress={async () => { await toggleFavorite(item.id, item.favorite); chargerSpots(); }}>
                    <Text style={styles.star}>{item.favorite ? '★' : '☆'}</Text>
                  </Pressable>
                </View>
                <Text style={styles.title}>{item.image} {item.title}</Text>
                {!!item.description && <Text style={styles.desc}>{item.description}</Text>}
                <View style={styles.actions}>
                  <Pressable onPress={() => { setEditingSpot(item); setModalVisible(true); }}>
                    <Text style={styles.lien}>Modifier</Text>
                  </Pressable>
                  <Pressable onPress={async () => { await deleteSpot(item.id); chargerSpots(); }}>
                    <Text style={[styles.lien, { color: '#C62828' }]}>Supprimer</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          )}
        />
      )}

      <SpotFormModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSave={handleSave}
        initialSpot={editingSpot}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16, backgroundColor: '#FAFAFA' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 10, paddingTop: 4,
  },
  brand: { fontSize: 26, fontWeight: 'bold', color: '#1F4E79' },
  publishBtn: {
    backgroundColor: '#2E7D32', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20,
  },
  publishTxt: { color: 'white', fontWeight: 'bold' },

  chipsRow: { gap: 8, alignItems: 'center' },
  chip: {
    height: 36, paddingHorizontal: 14, borderRadius: 18,
    backgroundColor: '#eee', justifyContent: 'center',
  },
  chipActive: { backgroundColor: '#1F4E79' },
  chipTxt: { color: '#333', fontWeight: '600' },
  chipTxtActive: { color: 'white' },

  search: {
    borderWidth: 1, borderColor: '#ddd', borderRadius: 20,
    paddingVertical: 10, paddingHorizontal: 16, marginVertical: 10,
    backgroundColor: 'white', fontSize: 15,
  },

  vide: { textAlign: 'center', color: '#666', marginTop: 30, fontSize: 16 },

  card: {
    backgroundColor: 'white', borderRadius: 16, marginBottom: 16,
    overflow: 'hidden', borderWidth: 1, borderColor: '#eee',
  },
  photo: { width: '100%', height: 220 },
  photoPlaceholder: {
    width: '100%', height: 160, backgroundColor: '#EEF3FA',
    alignItems: 'center', justifyContent: 'center',
  },
  cardBody: { padding: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cityBadge: { color: '#1F4E79', fontWeight: 'bold' },
  star: { fontSize: 24, color: '#F9A825' },
  title: { fontSize: 18, fontWeight: 'bold', marginTop: 6, color: '#222' },
  desc: { color: '#555', marginTop: 4 },
  actions: { flexDirection: 'row', gap: 20, marginTop: 10 },
  lien: { color: '#1F4E79', fontWeight: 'bold' },
});