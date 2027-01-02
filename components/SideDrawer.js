import React from 'react';
import { Modal, View, Text, Pressable, Switch, StyleSheet } from 'react-native';

const LIENS = [
  { id: 'accueil', texte: 'Accueil' },
  { id: 'favoris', texte: 'Mes favoris' },
  { id: 'apropos', texte: 'À propos' },
];

export default function SideDrawer({ visible, page, t, sombre, onTheme, onClose, onChoisir }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.fond}>
        <View style={[styles.menu, { backgroundColor: t.surface }]}>
          <Text style={[styles.logo, { color: t.bleu }]}>CitySpot</Text>
          {LIENS.map((lien) => (
            <Pressable
              key={lien.id}
              onPress={() => onChoisir(lien.id)}
              style={[styles.lien, page === lien.id && { backgroundColor: t.carte }]}
            >
              <Text style={{ color: page === lien.id ? t.bleu : t.texte, fontSize: 16, fontWeight: '700' }}>{lien.texte}</Text>
            </Pressable>
          ))}
          <View style={[styles.theme, { borderColor: t.ligne }]}>
            <Text style={{ color: t.texte, fontSize: 16 }}>Mode sombre</Text>
            <Switch value={sombre} onValueChange={onTheme} trackColor={{ true: t.vert }} />
          </View>
        </View>
        <Pressable style={{ flex: 1 }} onPress={onClose} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fond: { flex: 1, flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.5)' },
  menu: { width: 270, padding: 20, paddingTop: 54, borderTopRightRadius: 24, borderBottomRightRadius: 24 },
  logo: { fontSize: 26, fontWeight: '900', marginBottom: 24 },
  lien: { padding: 14, borderRadius: 14, marginBottom: 4 },
  theme: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 20, marginTop: 20, borderTopWidth: 1 },
});