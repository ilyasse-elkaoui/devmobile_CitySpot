// kayn fiha 3 states (loading / error / data)
// components/WeatherCard.js
import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';

export default function WeatherCard({ ville, meteo, loading, error }) {
  if (loading) {
    return (
      <View style={styles.carte}>
        <ActivityIndicator size="small" color="#1F4E79" />
        <Text style={styles.chargement}>Chargement météo...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.carte}>
        <Text style={styles.erreur}>{error}</Text>
      </View>
    );
  }

  if (!meteo) return null;

  return (
    <View style={styles.carte}>
      <Text style={styles.ville}>Météo à {ville}</Text>
      <Text style={styles.temp}>{meteo.temperature_2m} °C</Text>
      <Text style={styles.vent}>Vent : {meteo.wind_speed_10m} km/h</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  carte: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#E8F0FA',
    alignItems: 'center',
    marginBottom: 16,
  },
  ville: { fontSize: 16, fontWeight: 'bold', color: '#1F4E79' },
  temp: { fontSize: 36, fontWeight: 'bold', color: '#1F4E79' },
  vent: { fontSize: 14, color: '#555' },
  chargement: { marginTop: 8, color: '#555' },
  erreur: { color: '#C62828', fontWeight: 'bold' },
});