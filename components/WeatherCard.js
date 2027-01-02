import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';

// Choisit un emoji selon le code météo
const emojiMeteo = (code) => {
  if (code === 0) return '☀️';
  if (code <= 3) return '⛅';
  if (code <= 48) return '🌫️';
  if (code <= 67) return '🌧️';
  if (code <= 77) return '❄️';
  if (code <= 82) return '🌦️';
  if (code <= 86) return '❄️';
  return '⛈️';
};

export default function WeatherCard({ ville = '', meteo, loading, error, t }) {
  if (loading) return <ActivityIndicator color={t.bleu} />;
  if (error) return <Text style={{ color: t.gris, marginBottom: 8 }}>{error}</Text>;
  if (!meteo) return null;

  return (
    <View style={[styles.carte, { backgroundColor: t.bouton }]}>
      <View style={{ flex: 1 }}>
        <Text style={styles.ville}>{ville}</Text>
        <Text style={styles.vent}>Vent {Math.round(meteo.wind_speed_10m)} km/h</Text>
      </View>
      <Text style={styles.emoji}>{emojiMeteo(meteo.weather_code)}</Text>
      <Text style={styles.temp}>{Math.round(meteo.temperature_2m)}°</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  carte: { flexDirection: 'row', alignItems: 'center', padding: 18, borderRadius: 20, marginBottom: 14 },
  ville: { color: 'white', fontSize: 18, fontWeight: '800' },
  vent: { color: 'white', opacity: 0.85, marginTop: 4 },
  emoji: { fontSize: 36, marginHorizontal: 10 },
  temp: { color: 'white', fontSize: 42, fontWeight: '900' },
});