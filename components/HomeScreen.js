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
  Toutes: null,
  Casablanca: { lat: 33.57, lon: -7.59 },
  Rabat: { lat: 34.02, lon: -6.84 },
  Marrakech: { lat: 31.63, lon: -8.00 },
  Tanger: { lat: 35.76, lon: -5.83 },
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

  useEffect(() => {
    initDb();
  }, []);

  useEffect(() => {
    if (ville === 'Toutes') {
      setMeteo(null);
      setLoadingMeteo(false);
      return;
    }
    chargerMeteo();
  }, [ville]);

  useEffect(() => {
    chargerSpots();
  }, [ville, query]);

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
    } catch (e) {
      setErrorMeteo('Météo indisponible');
    } finally {
      setLoadingMeteo(false);
    }
  };

  const chargerSpots = async () => {
    setLoadingSpots(true);
    try {
      await initDb();
      const rows = await getSpots({ city: ville, query });
      setSpots(rows);
    } finally {
      setLoadingSpots(false);
    }
  };

  const handleSave = async (title, description, image, photo, city) => {
    try {
      if (editingSpot) {
        await updateSpot({
          id: editingSpot.id,
          title,
          description,
          city: city || editingSpot.city,
          image,
          photo,
        });
      } else {
        await addSpot({
          title,
          description,
          city: city || (ville === 'Toutes' ? 'Casablanca' : ville),
          image,
          photo,
        });
      }
      setModalVisible(false);
      await chargerSpots();
    } catch (e) {
      console.log('handleSave error:', e);
    }
  };

  const handleDelete = async (id) => {
    await deleteSpot(id);
    await chargerSpots();
  };

  const handleFav = async (item) => {
    await toggleFavorite(item.id, item.favorite);
    await chargerSpots();
  };

  return (
    <View style={styles.container}>
      {/* HERO HEADER */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.kicker}>EXPLOREZ LE MAROC</Text>
          <Text style={styles.brand}>🌍 CitySpot</Text>
          <Text style={styles.subtitle}>Les meilleurs spots près de vous</Text>
        </View>
        <Pressable
          style={styles.publishBtn}
          onPress={() => {
            setEditingSpot(null);
            setModalVisible(true);
          }}
        >
          <Text style={styles.publishTxt}>+ Publier</Text>
        </Pressable>
      </View>

      {/* City filter chips */}
      <View style={{ height: 46 }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {Object.keys(VILLES).map((v) => (
            <Pressable
              key={v}
              onPress={() => setVille(v)}
              style={[styles.chip, ville === v && styles.chipActive]}
            >
              <Text style={[styles.chipTxt, ville === v && styles.chipTxtActive]}>
                {v}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Modern search bar */}
      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Rechercher un lieu, une ville..."
          placeholderTextColor="#9AA6B8"
          value={query}
          onChangeText={setQuery}
        />
      </View>

      {/* Weather */}
      {ville !== 'Toutes' && (
        <WeatherCard
          ville={ville}
          meteo={meteo}
          loading={loadingMeteo}
          error={errorMeteo}
        />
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
                  <Text style={{ fontSize: 64 }}>{item.image || '📍'}</Text>
                </View>
              )}

              <View style={styles.cardBody}>
                <View style={styles.rowBetween}>
                  <Text style={styles.cityBadge}>📍 {item.city}</Text>
                  <Pressable onPress={() => handleFav(item)}>
                    <Text style={styles.star}>{item.favorite ? '★' : '☆'}</Text>
                  </Pressable>
                </View>

                <Text style={styles.title}>
                  {item.image} {item.title}
                </Text>

                {!!item.description && (
                  <Text style={styles.desc}>{item.description}</Text>
                )}

                <View style={styles.actions}>
                  <Pressable
                    onPress={() => {
                      setEditingSpot(item);
                      setModalVisible(true);
                    }}
                  >
                    <Text style={styles.lien}>✏️ Modifier</Text>
                  </Pressable>
                  <Pressable onPress={() => handleDelete(item.id)}>
                    <Text style={[styles.lien, { color: '#C62828' }]}>
                      🗑️ Supprimer
                    </Text>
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
        defaultCity={ville === 'Toutes' ? 'Casablanca' : ville}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16, backgroundColor: '#F5F7FA' },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 16,
  },
  kicker: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: '#2E7D32',
    marginBottom: 4,
  },
  brand: {
    fontSize: 32,
    fontWeight: '900',
    color: '#1F4E79',
    letterSpacing: -0.5,
  },
  subtitle: { fontSize: 13, color: '#7A889E', marginTop: 2 },
  publishBtn: {
    backgroundColor: '#1F4E79',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 26,
    shadowColor: '#1F4E79',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  publishTxt: { color: 'white', fontWeight: '800', fontSize: 14 },

  chipsRow: { gap: 8, alignItems: 'center', paddingVertical: 2 },
  chip: {
    height: 38,
    paddingHorizontal: 18,
    borderRadius: 20,
    backgroundColor: 'white',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E4EAF2',
  },
  chipActive: { backgroundColor: '#1F4E79', borderColor: '#1F4E79' },
  chipTxt: { color: '#33415C', fontWeight: '700', fontSize: 13 },
  chipTxtActive: { color: 'white' },

  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 26,
    paddingHorizontal: 16,
    marginVertical: 12,
    borderWidth: 1,
    borderColor: '#E4EAF2',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  searchIcon: { fontSize: 18, marginRight: 8 },
  searchInput: { flex: 1, paddingVertical: 12, fontSize: 15, color: '#1A1A1A' },

  vide: { textAlign: 'center', color: '#7A889E', marginTop: 30 },

  card: {
    backgroundColor: 'white',
    borderRadius: 22,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EDF0F5',
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  photo: { width: '100%', height: 230 },
  photoPlaceholder: {
    width: '100%',
    height: 180,
    backgroundColor: '#EEF3FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: { padding: 16 },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cityBadge: {
    color: '#1F4E79',
    fontWeight: '800',
    fontSize: 12,
    backgroundColor: '#EEF3FA',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    overflow: 'hidden',
  },
  star: { fontSize: 26, color: '#F9A825' },
  title: { fontSize: 20, fontWeight: '800', marginTop: 10, color: '#1A1A1A' },
  desc: { color: '#5A6B80', marginTop: 4, lineHeight: 20 },
  actions: { flexDirection: 'row', gap: 22, marginTop: 14 },
  lien: { color: '#1F4E79', fontWeight: '800' },
});