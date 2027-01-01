// components/HomeScreen.js
import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, ScrollView, Pressable,
  ActivityIndicator, StyleSheet,
} from 'react-native';
import WeatherCard from './WeatherCard';
import SpotFormModal from './SpotFormModal';
import {
  initDb, getSpotsByCity, addSpot, updateSpot, deleteSpot, toggleFavorite,
} from '../db';

// Coordonnées des villes pour Open-Meteo (gratuit, sans clé)
const VILLES = {
  Casablanca: { lat: 33.57, lon: -7.59 },
  Rabat:      { lat: 34.02, lon: -6.84 },
  Marrakech:  { lat: 31.63, lon: -8.00 },
  Tanger:     { lat: 35.76, lon: -5.83 },
};

export default function HomeScreen() {
  const [ville, setVille] = useState('Casablanca');
  const [meteo, setMeteo] = useState(null);
  const [loadingMeteo, setLoadingMeteo] = useState(true);
  const [errorMeteo, setErrorMeteo] = useState(null);

  const [spots, setSpots] = useState([]);
  const [loadingSpots, setLoadingSpots] = useState(true);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingSpot, setEditingSpot] = useState(null);

  // 1. Initialiser la base SQLite une seule fois au démarrage
  useEffect(() => {
    initDb().catch((e) => console.log('Erreur init DB:', e));
  }, []);

  // 2. Recharger météo + spots à chaque changement de ville
  useEffect(() => {
    chargerMeteo();
    chargerSpots();
  }, [ville]);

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
      await initDb(); // sécurité si pas encore prête
      const rows = await getSpotsByCity(ville);
      setSpots(rows);
    } catch (e) {
      console.log('Erreur chargement spots:', e);
    } finally {
      setLoadingSpots(false);
    }
  };

  // ---- Actions CRUD ----
  const ouvrirAjout = () => {
    setEditingSpot(null);
    setModalVisible(true);
  };

  const ouvrirModif = (spot) => {
    setEditingSpot(spot);
    setModalVisible(true);
  };

  const handleSave = async (title, description, image) => {
    try {
      if (editingSpot) {
        await updateSpot(editingSpot.id, title, description, image);
      } else {
        await addSpot(title, description, ville, image);
      }
      setModalVisible(false);
      await chargerSpots(); // relire depuis SQLite → met à jour l'écran
    } catch (e) {
      console.log('Erreur sauvegarde:', e);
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
      {/* Sélecteur de ville (scroll horizontal) */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.villesScroll}
        contentContainerStyle={styles.villesRow}
      >
        {Object.keys(VILLES).map((v) => (
          <Pressable
            key={v}
            onPress={() => setVille(v)}
            style={[styles.villeBtn, ville === v && styles.villeBtnActive]}
          >
            <Text style={[styles.villeTxt, ville === v && styles.villeTxtActive]}>
              {v}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Météo */}
      <WeatherCard
        ville={ville}
        meteo={meteo}
        loading={loadingMeteo}
        error={errorMeteo}
      />

      {/* Bouton Ajouter */}
      <Pressable style={styles.addBtn} onPress={ouvrirAjout}>
        <Text style={styles.addBtnTxt}>+ Ajouter un spot à {ville}</Text>
      </Pressable>

      {/* Liste des spots */}
      {loadingSpots ? (
        <ActivityIndicator size="large" color="#1F4E79" style={{ marginTop: 20 }} />
      ) : spots.length === 0 ? (
        <Text style={styles.vide}>Aucun spot dans cette ville. Ajoutez-en un !</Text>
      ) : (
        <FlatList
          data={spots}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <View style={styles.carteSpot}>
              <View style={styles.spotHeader}>
                <Text style={styles.spotImage}>{item.image || '📍'}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.spotTitle}>{item.title}</Text>
                  {!!item.description && (
                    <Text style={styles.spotDesc}>{item.description}</Text>
                  )}
                </View>
                <Pressable onPress={() => handleFav(item)}>
                  <Text style={styles.star}>
                    {item.favorite ? '★' : '☆'}
                  </Text>
                </Pressable>
              </View>

              <View style={styles.actions}>
                <Pressable onPress={() => ouvrirModif(item)}>
                  <Text style={styles.lien}>Modifier</Text>
                </Pressable>
                <Pressable onPress={() => handleDelete(item.id)}>
                  <Text style={[styles.lien, { color: '#C62828' }]}>Supprimer</Text>
                </Pressable>
              </View>
            </View>
          )}
        />
      )}

      {/* Modal Ajout / Modif */}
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
  container: { flex: 1, paddingHorizontal: 16 },
  villesScroll: { marginBottom: 12 },
  villesRow: { gap: 8, paddingVertical: 4 },
  villeBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: '#eee',
  },
  villeBtnActive: { backgroundColor: '#1F4E79' },
  villeTxt: { color: '#333', fontWeight: '500' },
  villeTxtActive: { color: 'white', fontWeight: 'bold' },

  addBtn: {
    backgroundColor: '#2E7D32',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 12,
  },
  addBtnTxt: { color: 'white', fontWeight: 'bold', fontSize: 15 },

  vide: { textAlign: 'center', color: '#666', marginTop: 20 },

  carteSpot: {
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    backgroundColor: 'white',
  },
  spotHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  spotImage: { fontSize: 30 },
  spotTitle: { fontSize: 16, fontWeight: 'bold', color: '#1F4E79' },
  spotDesc: { color: '#666', fontSize: 13, marginTop: 2 },
  star: { fontSize: 26, color: '#F9A825', paddingHorizontal: 4 },

  actions: { flexDirection: 'row', gap: 20, marginTop: 8, paddingLeft: 40 },
  lien: { color: '#1F4E79', fontWeight: 'bold' },
});