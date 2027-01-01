// components/SpotFormModal.js
import React, { useState, useEffect } from 'react';
import {
  Modal, View, Text, TextInput, Button, StyleSheet, Pressable,
} from 'react-native';

export default function SpotFormModal({ visible, onClose, onSave, initialSpot }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('📍');

  // Si on modifie un spot existant, pré-remplir les champs
  useEffect(() => {
    if (initialSpot) {
      setTitle(initialSpot.title);
      setDescription(initialSpot.description || '');
      setImage(initialSpot.image || '📍');
    } else {
      setTitle('');
      setDescription('');
      setImage('📍');
    }
  }, [initialSpot, visible]);

  const handleSave = () => {
    if (title.trim() === '') return; // titre obligatoire
    onSave(title.trim(), description.trim(), image.trim() || '📍');
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={true}>
      <View style={styles.overlay}>
        <View style={styles.modal}>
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

          <Text style={styles.label}>Icône / Emoji</Text>
          <TextInput
            style={styles.input}
            placeholder="🏖️ ☕ 🕌 ..."
            value={image}
            onChangeText={setImage}
          />

          <View style={styles.boutons}>
            <Pressable style={styles.annuler} onPress={onClose}>
              <Text style={styles.txtAnnuler}>Annuler</Text>
            </Pressable>
            <Pressable style={styles.enregistrer} onPress={handleSave}>
              <Text style={styles.txtEnregistrer}>Enregistrer</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: 20,
  },
  modal: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
  },
  titre: { fontSize: 20, fontWeight: 'bold', marginBottom: 16, color: '#1F4E79' },
  label: { fontSize: 14, color: '#333', marginBottom: 4, marginTop: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
  },
  boutons: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 20, gap: 12 },
  annuler: { paddingVertical: 10, paddingHorizontal: 16 },
  enregistrer: {
    backgroundColor: '#1F4E79',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  txtAnnuler: { color: '#555', fontWeight: 'bold' },
  txtEnregistrer: { color: 'white', fontWeight: 'bold' },
});