import React, { useState, useEffect } from 'react';
import { Modal, View, Text, TextInput, Pressable, Image, ScrollView, StyleSheet } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import CityPicker from './CityPicker';

export default function SpotFormModal({ visible, t, onClose, onSave, initialSpot, defaultCity }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [photo, setPhoto] = useState(null);
  const [city, setCity] = useState('');
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    setTitle(initialSpot?.title || '');
    setDescription(initialSpot?.description || '');
    setPhoto(initialSpot?.photo || null);
    setCity(initialSpot?.city || defaultCity);
    setErreur('');
  }, [initialSpot, visible]);

  const choisirPhoto = async (camera) => {
    const perm = camera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const options = { quality: 0.8, mediaTypes: ImagePicker.MediaTypeOptions.Images };
    const res = camera
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync(options);
    if (!res.canceled) setPhoto(res.assets[0].uri);
  };

  const enregistrer = async () => {
    if (!title.trim() || !city) {
      setErreur('Ajoutez un titre et une ville.');
      return;
    }
    try {
      await onSave({ title: title.trim(), description: description.trim(), city, photo, image: '' });
    } catch (e) {
      setErreur('Enregistrement impossible. Essayez une photo plus petite.');
    }
  };

  const champ = [styles.champ, { backgroundColor: t.surface, borderColor: t.ligne, color: t.texte }];
  const boutonPhoto = [styles.bouton, { backgroundColor: t.carte }];

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: t.fond }} contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
        <View style={styles.entete}>
          <Text style={[styles.titre, { color: t.bleu }]}>{initialSpot ? 'Modifier le spot' : 'Nouveau spot'}</Text>
          <Pressable onPress={onClose} hitSlop={10}><Text style={{ color: t.gris, fontSize: 22 }}>✕</Text></Pressable>
        </View>

        <TextInput style={champ} placeholder="Titre" placeholderTextColor={t.gris} value={title} onChangeText={setTitle} />
        <TextInput style={[champ, { minHeight: 80 }]} placeholder="Description" placeholderTextColor={t.gris} value={description} onChangeText={setDescription} multiline />

        <Text style={[styles.label, { color: t.texte }]}>Ville : {city || 'aucune'}</Text>
        <CityPicker key={`${visible}-${city}`} t={t} onChoisir={(v) => setCity(v.name)} />

        <View style={styles.rangee}>
          <Pressable style={boutonPhoto} onPress={() => choisirPhoto(true)}><Text style={{ color: t.bleu, fontWeight: '700' }}>📷 Caméra</Text></Pressable>
          <Pressable style={boutonPhoto} onPress={() => choisirPhoto(false)}><Text style={{ color: t.bleu, fontWeight: '700' }}>🖼️ Galerie</Text></Pressable>
        </View>

        {photo && (
          <View>
            <Image source={{ uri: photo }} style={[styles.apercu, { backgroundColor: t.carte }]} resizeMode="contain" />
            <Pressable onPress={() => setPhoto(null)}><Text style={styles.retirer}>Retirer la photo</Text></Pressable>
          </View>
        )}

        {!!erreur && <Text style={styles.retirer}>{erreur}</Text>}

        <View style={styles.rangee}>
          <Pressable style={boutonPhoto} onPress={onClose}><Text style={{ color: t.gris, fontWeight: '700' }}>Annuler</Text></Pressable>
          <Pressable style={[styles.bouton, { backgroundColor: t.bouton }]} onPress={enregistrer}>
            <Text style={{ color: 'white', fontWeight: '800' }}>Enregistrer</Text>
          </Pressable>
        </View>
      </ScrollView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  page: { width: '100%', maxWidth: 500, alignSelf: 'center', padding: 18, paddingTop: 44 },
  entete: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  titre: { fontSize: 22, fontWeight: '900' },
  champ: { borderWidth: 1, padding: 13, borderRadius: 14, marginBottom: 12, fontSize: 15 },
  label: { fontWeight: '700', marginBottom: 8 },
  rangee: { flexDirection: 'row', gap: 12, marginVertical: 12 },
  bouton: { flex: 1, alignItems: 'center', padding: 13, borderRadius: 24 },
  apercu: { width: '100%', height: 260, borderRadius: 18 },
  retirer: { color: '#E53935', fontWeight: '700', marginTop: 8 },
});