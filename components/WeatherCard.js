// components/WeatherCard.js
import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';

function weatherEmoji(code) {
  if (code === 0) return '☀️';
  if (code <= 3) return '⛅';
  if (code <= 48) return '🌫️';
  if (code <= 67) return '🌧️';
  if (code <= 77) return '❄️';
  if (code <= 82) return '🌦️';
  return '⛈️';
}

export default function WeatherCard({ ville, meteo, loading, error }) {
  if (loading) {
    return (
      <View style={styles.carte}>
        <ActivityIndicator color="#fff" />
        <Text style={styles.loadingTxt}>Chargement météo...</Text>
      </View>
    );
  }
  if (error) {
    return (
      <View style={styles.carte}>
        <Text style={{ color: '#FFE0E0', fontWeight: '600' }}>{error}</Text>
      </View>
    );
  }
  if (!meteo) return null;

  return (
    <View style={styles.carte}>
      <View style={{ flex: 1 }}>
        <Text style={styles.ville}>📍 {ville}</Text>
        <Text style={styles.cond}>Météo actuelle · Vent {Math.round(meteo.wind_speed_10m)} km/h</Text>
      </View>
      <Text style={styles.icon}>{weatherEmoji(meteo.weather_code)}</Text>
      <Text style={styles.temp}>{Math.round(meteo.temperature_2m)}°</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  carte: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 22,
    backgroundColor: '#1F4E79',
    marginBottom: 14,
    shadowColor: '#1F4E79',
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  ville: { color: 'white', fontSize: 17, fontWeight: '800' },
  cond: { color: '#BBD4EE', fontSize: 12, marginTop: 2 },
  icon: { fontSize: 38, marginHorizontal: 8 },
  temp: { color: 'white', fontSize: 42, fontWeight: '900' },
  loadingTxt: { color: 'white', marginLeft: 8, fontWeight: '600' },
});