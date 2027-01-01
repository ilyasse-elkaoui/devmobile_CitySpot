// components/SpotFormModal.js
import React, { useState, useEffect } from 'react';
import {
  Modal, View, Text, TextInput, Pressable, Image, StyleSheet, ScrollView,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';

const CITIES = ['Casablanca', 'Rabat', 'Marrakech', 'Tanger'];

export default function SpotFormModal({
  visible, onClose, onSave, initialSpot, defaultCity,
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('📍');
  const [photo, setPhoto] = useState(null);
  const [city, setCity] = useState(defaultCity || 'Casablanca');
  const [citySearch, setCitySearch] = useState('');
  const [showCityPicker, setShowCityPicker] = useState(false);

  useEffect(() => {
    if (initialSpot) {
      setTitle(initialSpot.title);
      setDescription(initialSpot.description || '');
      setImage(initialSpot.image || '📍');
      setPhoto(initialSpot.photo || null);
      setCity(initialSpot.city || 'Casablanca');
    } else {
      setTitle('');
      setDescription('');
      setImage('📍');
      setPhoto(null);
      setCity(defaultCity || 'Casablanca');
    }
    setCitySearch('');
    setShowCityPicker(false);
  }, [initialSpot, visible, defaultCity]);

  const filteredCities = CITIES.filter((c) =>
    c.toLowerCase().includes(citySearch.toLowerCase().trim())
  );

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) return;
    const res = await ImagePicker.launchCameraAsync({
      quality: 0.7,
      allowsEditing: true,
      aspect: [4, 3],
    });
    if (!res.canceled) setPhoto(res.assets[0].uri);
  };

  const pickFromGallery = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const res = await ImagePicker.launchImageLibraryAsync({
      quality: 0.7,
      allowsEditing: true,
      aspect: [4, 3],
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
    });
    if (!res.canceled) setPhoto(res.assets[0].uri);
  };

  const handleSave = () => {
    if (!title.trim()) return;
    // on passe city en 5e argument
    onSave(title.trim(), description.trim(), image.trim() || '📍', photo, city);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <ScrollView contentContainerStyle={{ padding: 20 }}>
            <Text style={styles.titre}>
              {initialSpot ? 'Modifier le spot' : 'Nouveau spot'}
            </Text>

            <Text style={styles.label}>Titre *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Plage Ain Diab"
              value={title}
              onChangeText={setTitle}
            />

            <Text style={styles.label}>Description</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Super coucher de soleil"
              value={description}
              onChangeText={setDescription}
            />

            <Text style={styles.label}>Emoji / Icône</Text>
            <TextInput
              style={styles.input}
              placeholder="🏖️ ☕ 🕌"
              value={image}
              onChangeText={setImage}
            />

            {/* --- CITY PICKER (recherche + sélection uniquement dans CITIES) --- */}
            <Text style={styles.label}>Ville * (obligatoire)</Text>
            <Pressable
              style={styles.selectBtn}
              onPress={() => setShowCityPicker((s) => !s)}
            >
              <Text style={{ color: '#1A1A1A', fontSize: 16 }}>📍 {city}</Text>
              <Text style={{ color: '#1F4E79', fontWeight: 'bold' }}>
                {showCityPicker ? '▲' : '▼'}
              </Text>
            </Pressable>

            {showCityPicker && (
              <View style={styles.dropdown}>
                <TextInput
                  style={[styles.input, { marginBottom: 8 }]}
                  placeholder="Rechercher une ville..."
                  value={citySearch}
                  onChangeText={setCitySearch}
                />
                {filteredCities.length === 0 ? (
                  <Text style={{ color: '#8894A7', padding: 8 }}>
                    Aucune ville trouvée
                  </Text>
                ) : (
                  filteredCities.map((c) => (
                    <Pressable
                      key={c}
                      onPress={() => {
                        setCity(c);
                        setShowCityPicker(false);
                        setCitySearch('');
                      }}
                      style={[
                        styles.cityItem,
                        city === c && { backgroundColor: '#1F4E79' },
                      ]}
                    >
                      <Text
                        style={{
                          color: city === c ? 'white' : '#1A1A1A',
                          fontWeight: '600',
                        }}
                      >
                        📍 {c}
                      </Text>
                    </Pressable>
                  ))
                )}
              </View>
            )}

            <Text style={styles.label}>Photo (optionnelle)</Text>
            <View style={styles.photoRow}>
              <Pressable style={styles.photoBtn} onPress={takePhoto}>
                <Text style={{ color: '#1F4E79', fontWeight: 'bold' }}>
                  📷 Prendre photo
                </Text>
              </Pressable>
              <Pressable style={styles.photoBtn} onPress={pickFromGallery}>
                <Text style={{ color: '#1F4E79', fontWeight: 'bold' }}>
                  🖼️ Galerie
                </Text>
              </Pressable>
            </View>

            {photo && (
              <View style={{ marginTop: 10 }}>
                <Image source={{ uri: photo }} style={styles.preview} />
                <Pressable onPress={() => setPhoto(null)}>
                  <Text style={{ color: '#C62828', marginTop: 4 }}>
                    Retirer la photo
                  </Text>
                </Pressable>
              </View>
            )}

            <View style={styles.boutons}>
              <Pressable onPress={onClose} style={styles.annuler}>
                <Text style={{ color: '#555', fontWeight: 'bold' }}>Annuler</Text>
              </Pressable>
              <Pressable onPress={handleSave} style={styles.enregistrer}>
                <Text style={{ color: 'white', fontWeight: 'bold' }}>
                  Enregistrer
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
  },
  modal: {
    backgroundColor: 'white',
    borderRadius: 16,
    marginHorizontal: 20,
    maxHeight: '90%',
  },
  titre: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#1F4E79',
  },
  label: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
    marginTop: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
  },
  selectBtn: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
  },
  dropdown: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 8,
    marginTop: 6,
  },
  cityItem: {
    padding: 10,
    borderRadius: 8,
    marginTop: 4,
  },
  photoRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  photoBtn: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#EEF3FA',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1F4E79',
  },
  preview: { width: '100%', height: 180, borderRadius: 10 },
  boutons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 20,
    gap: 12,
  },
  annuler: { paddingVertical: 10, paddingHorizontal: 16 },
  enregistrer: {
    backgroundColor: '#1F4E79',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
});