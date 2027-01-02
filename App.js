import React, { useState } from 'react';
import { SafeAreaView, View, Text, Pressable, StyleSheet, Platform, StatusBar } from 'react-native';
import HomeScreen from './components/HomeScreen';
import SideDrawer from './components/SideDrawer';
import { CLAIR, SOMBRE } from './theme';

export default function App() {
  const [page, setPage] = useState('accueil');
  const [menuOuvert, setMenuOuvert] = useState(false);
  const [sombre, setSombre] = useState(false);
  const t = sombre ? SOMBRE : CLAIR;

  return (
    <SafeAreaView style={[styles.app, { backgroundColor: t.fond }]}>
      <StatusBar barStyle={sombre ? 'light-content' : 'dark-content'} backgroundColor={t.fond} />
      <View style={[styles.barre, { backgroundColor: t.surface, borderColor: t.ligne }]}>
        <Pressable onPress={() => setMenuOuvert(true)} hitSlop={10}>
          <Text style={{ fontSize: 24, color: t.bleu }}>☰</Text>
        </Pressable>
        <Text style={[styles.nom, { color: t.bleu }]}>CitySpot</Text>
      </View>

      {page === 'apropos' ? (
        <View style={[styles.apropos, { backgroundColor: t.surface }]}>
          <Text style={[styles.nom, { color: t.bleu }]}>À propos</Text>
          <Text style={{ color: t.texte, lineHeight: 22 }}>CitySpot aide à découvrir de beaux endroits. Projet réalisé par ilyasse elkaoui - redda harchid - walid jamal.</Text>
        </View>
      ) : (
        <HomeScreen page={page} t={t} />
      )}

      <SideDrawer
        visible={menuOuvert}
        page={page}
        t={t}
        sombre={sombre}
        onTheme={() => setSombre(!sombre)}
        onClose={() => setMenuOuvert(false)}
        onChoisir={(p) => { setPage(p); setMenuOuvert(false); }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  barre: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1 },
  nom: { fontSize: 22, fontWeight: '900' },
  apropos: { margin: 16, padding: 20, gap: 12, borderRadius: 20 },
});