import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Pressable, ActivityIndicator, StyleSheet } from 'react-native';

export default function CityPicker({ t, onChoisir }) {
  const [nom, setNom] = useState('');
  const [villes, setVilles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    let actif = true;
    setVilles([]);
    setErreur('');
    setLoading(false);

    const chercher = async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(nom.trim())}&count=6&language=fr`
        );
        if (!response.ok) throw new Error('Erreur réseau');
        const data = await response.json();
        if (actif) {
          setVilles(data.results || []);
          if (!data.results) setErreur('Aucune ville trouvée');
        }
      } catch (e) {
        if (actif) setErreur('Recherche indisponible');
      } finally {
        if (actif) setLoading(false);
      }
    };

    // On attend que l'utilisateur arrête de taper
    const timer = nom.trim().length >= 2 ? setTimeout(chercher, 400) : null;
    return () => { actif = false; clearTimeout(timer); };
  }, [nom]);

  return (
    <View style={{ marginBottom: 8 }}>
      <TextInput
        style={[styles.champ, { backgroundColor: t.carte, color: t.texte }]}
        placeholder="Tapez le nom d’une ville"
        placeholderTextColor={t.gris}
        value={nom}
        onChangeText={setNom}
      />
      {loading && <ActivityIndicator color={t.bleu} />}
      {!!erreur && <Text style={{ color: t.gris, padding: 8 }}>{erreur}</Text>}
      {villes.map((v) => (
        <Pressable key={v.id} onPress={() => onChoisir(v)} style={[styles.ville, { borderColor: t.ligne }]}>
          <Text style={{ color: t.texte, fontWeight: '700' }}>{v.name}</Text>
          <Text style={{ color: t.gris, fontSize: 12 }}>{[v.admin1, v.country].filter(Boolean).join(', ')}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  champ: { padding: 13, borderRadius: 24 },
  ville: { paddingVertical: 10, paddingHorizontal: 8, borderBottomWidth: 1 },
});