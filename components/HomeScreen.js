import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Pressable, ActivityIndicator, TextInput, Image, StyleSheet } from 'react-native';
import WeatherCard from './WeatherCard';
import SpotFormModal from './SpotFormModal';
import CityPicker from './CityPicker';
import { initDb, getSpots, addSpot, updateSpot, deleteSpot, toggleFavorite } from '../db';

// La photo garde sa forme, entre 4:5 et 1.91:1 (comme Instagram)
function PhotoAuto({ uri }) {
  const [ratio, setRatio] = useState(1);
  useEffect(() => {
    Image.getSize(uri, (w, h) => setRatio(Math.min(1.91, Math.max(0.8, w / h))), () => {});
  }, [uri]);
  return <Image source={{ uri }} style={{ width: '100%', aspectRatio: ratio }} resizeMode="cover" />;
}

export default function HomeScreen({ page, t }) {
  const [ville, setVille] = useState(null); // null = toutes les villes
  const [choixVille, setChoixVille] = useState(false);
  const [query, setQuery] = useState('');
  const [meteo, setMeteo] = useState(null);
  const [loadingMeteo, setLoadingMeteo] = useState(false);
  const [errorMeteo, setErrorMeteo] = useState(null);
  const [spots, setSpots] = useState([]);
  const [loadingSpots, setLoadingSpots] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingSpot, setEditingSpot] = useState(null);
  const [aSupprimer, setASupprimer] = useState(null);

  useEffect(() => {
    let actif = true;
    setMeteo(null);
    setErrorMeteo(null);
    setLoadingMeteo(ville !== null);

    const chargerMeteo = async () => {
      try {
        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${ville.latitude}&longitude=${ville.longitude}&current=temperature_2m,wind_speed_10m,weather_code`
        );
        if (!response.ok) throw new Error('Erreur réseau');
        const data = await response.json();
        if (actif) setMeteo(data.current);
      } catch (e) {
        if (actif) setErrorMeteo('Météo indisponible');
      } finally {
        if (actif) setLoadingMeteo(false);
      }
    };

    if (ville) chargerMeteo();
    return () => { actif = false; };
  }, [ville]);

  useEffect(() => {
    chargerSpots();
  }, [ville, query]);

  const chargerSpots = async () => {
    setLoadingSpots(true);
    try {
      await initDb();
      setSpots(await getSpots({ city: ville ? ville.name : 'Toutes', query }));
    } finally {
      setLoadingSpots(false);
    }
  };

  const handleSave = async (spot) => {
    if (editingSpot) await updateSpot({ ...spot, id: editingSpot.id });
    else await addSpot(spot);
    setModalVisible(false);
    await chargerSpots();
  };

  const handleDelete = async (id) => {
    await deleteSpot(id);
    setASupprimer(null);
    await chargerSpots();
  };

  const handleFav = async (item) => {
    await toggleFavorite(item.id, item.favorite);
    await chargerSpots();
  };

  const liste = page === 'favoris' ? spots.filter((s) => s.favorite) : spots;
  const fondCarte = { backgroundColor: t.surface, borderColor: t.ligne };

  return (
    <View style={styles.container}>
      <View style={styles.ligne}>
        <Pressable style={[styles.pill, styles.bordure, fondCarte]} onPress={() => setChoixVille(!choixVille)}>
          <Text style={[styles.titre, { color: t.texte }]}>📍 {ville ? ville.name : 'Ville'} ▾</Text>
        </Pressable>
        <Pressable
          style={[styles.pill, { backgroundColor: t.bouton }]}
          onPress={() => { setEditingSpot(null); setModalVisible(true); }}
        >
          <Text style={styles.blanc}>+ Publier</Text>
        </Pressable>
      </View>

      {choixVille && (
        <View style={[styles.panneau, fondCarte]}>
          <CityPicker t={t} onChoisir={(v) => { setVille(v); setChoixVille(false); }} />
          <Pressable onPress={() => { setVille(null); setChoixVille(false); }}>
            <Text style={{ color: t.vert, fontWeight: '700', padding: 8 }}>Toutes les villes</Text>
          </Pressable>
        </View>
      )}

      <View style={[styles.recherche, fondCarte]}>
        <Text>🔍</Text>
        <TextInput
          style={[styles.saisie, { color: t.texte }]}
          placeholder="Rechercher un lieu, une ville"
          placeholderTextColor={t.gris}
          value={query}
          onChangeText={setQuery}
        />
      </View>

      <WeatherCard ville={ville ? ville.name : ''} meteo={meteo} loading={loadingMeteo} error={errorMeteo} t={t} />

      {aSupprimer !== null && (
        <View style={[styles.ligne, styles.panneau, fondCarte]}>
          <Text style={{ color: t.texte }}>Supprimer ce spot ?</Text>
          <Pressable onPress={() => setASupprimer(null)}><Text style={{ color: t.gris }}>Annuler</Text></Pressable>
          <Pressable onPress={() => handleDelete(aSupprimer)}><Text style={styles.rouge}>Supprimer</Text></Pressable>
        </View>
      )}

      {loadingSpots ? (
        <ActivityIndicator size="large" color={t.bleu} />
      ) : (
        <FlatList
          data={liste}
          keyExtractor={(item) => String(item.id)}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={<Text style={[styles.vide, { color: t.gris }]}>Aucun spot pour le moment.</Text>}
          renderItem={({ item }) => (
            <View style={[styles.post, fondCarte]}>
              {item.photo ? (
                <PhotoAuto uri={item.photo} />
              ) : (
                <View style={[styles.sansPhoto, { backgroundColor: t.carte }]}>
                  <Text style={{ fontSize: 60 }}>{item.image || '📍'}</Text>
                </View>
              )}

              <View style={styles.corps}>
                <View style={styles.ligne}>
                  <Text style={[styles.badge, { backgroundColor: t.carte, color: t.bleu }]}>📍 {item.city}</Text>
                  <Pressable onPress={() => handleFav(item)} hitSlop={10}>
                    <Text style={{ fontSize: 28, color: item.favorite ? '#F9A825' : t.gris }}>{item.favorite ? '★' : '☆'}</Text>
                  </Pressable>
                </View>

                <Text style={[styles.titrePost, { color: t.texte }]}>{item.title}</Text>
                {!!item.description && <Text style={{ color: t.gris, lineHeight: 20 }}>{item.description}</Text>}

                <View style={styles.actions}>
                  <Pressable onPress={() => { setEditingSpot(item); setModalVisible(true); }}>
                    <Text style={{ color: t.bleu, fontWeight: '700' }}>Modifier</Text>
                  </Pressable>
                  <Pressable onPress={() => setASupprimer(item.id)}><Text style={styles.rouge}>Supprimer</Text></Pressable>
                </View>
              </View>
            </View>
          )}
        />
      )}

      <SpotFormModal
        visible={modalVisible}
        t={t}
        onClose={() => setModalVisible(false)}
        onSave={handleSave}
        initialSpot={editingSpot}
        defaultCity={ville ? ville.name : ''}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, width: '100%', maxWidth: 500, alignSelf: 'center', paddingHorizontal: 14 },
  ligne: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 },
  pill: { paddingVertical: 10, paddingHorizontal: 18, borderRadius: 24 },
  bordure: { borderWidth: 1 },
  titre: { fontSize: 15, fontWeight: '800' },
  blanc: { color: 'white', fontWeight: '800' },
  panneau: { borderWidth: 1, borderRadius: 18, padding: 12, marginBottom: 10 },
  recherche: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 26, paddingHorizontal: 16, marginBottom: 12 },
  saisie: { flex: 1, paddingVertical: 12, fontSize: 15 },
  post: {
    borderWidth: 1, borderRadius: 20, overflow: 'hidden', marginBottom: 16,
    shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 3,
  },
  sansPhoto: { width: '100%', aspectRatio: 1.9, alignItems: 'center', justifyContent: 'center' },
  corps: { paddingHorizontal: 16, paddingBottom: 16 },
  badge: { paddingVertical: 5, paddingHorizontal: 12, borderRadius: 14, fontSize: 12, fontWeight: '800', overflow: 'hidden' },
  titrePost: { fontSize: 20, fontWeight: '800', marginBottom: 4 },
  actions: { flexDirection: 'row', gap: 24, marginTop: 14 },
  rouge: { color: '#E53935', fontWeight: '700' },
  vide: { textAlign: 'center', marginTop: 40 },
});