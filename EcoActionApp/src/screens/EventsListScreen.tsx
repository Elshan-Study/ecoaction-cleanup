import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet, Platform } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import DateTimePicker from '@react-native-community/datetimepicker';
import api from '../api/client';
import { Event } from '../types';
import { EventsStackParamList } from '../navigation/AppNavigator';
import { colors, spacing, radius } from '../theme';

type NavProp = NativeStackNavigationProp<EventsStackParamList, 'EventsList'>;

const CITIES = ['Baku', 'Ganja', 'Sumgait'];
const STATUSES = ['upcoming', 'ongoing', 'completed', 'cancelled'];

const STATUS_LABELS: Record<string, string> = {
  upcoming: 'Скоро',
  ongoing: 'Идёт',
  completed: 'Завершено',
  cancelled: 'Отменено',
};

function formatDate(d: Date) {
  return d.toISOString().slice(0, 10);
}

export default function EventsListScreen() {
  const navigation = useNavigation<NavProp>();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [city, setCity] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [dateFrom, setDateFrom] = useState<Date | null>(null);
  const [dateTo, setDateTo] = useState<Date | null>(null);
  const [showFromPicker, setShowFromPicker] = useState(false);
  const [showToPicker, setShowToPicker] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    const params: Record<string, string> = {};
    if (city) params.city = city;
    if (status) params.status = status;
    if (dateFrom) params.dateFrom = formatDate(dateFrom);
    if (dateTo) params.dateTo = formatDate(dateTo);

    api.get<Event[]>('/events', { params })
      .then((res) => setEvents(res.data))
      .catch(() => setError('Не удалось загрузить мероприятия'))
      .finally(() => setLoading(false));
  }, [city, status, dateFrom, dateTo]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const resetFilters = () => {
    setCity(null);
    setStatus(null);
    setDateFrom(null);
    setDateTo(null);
  };

  return (
    <View style={styles.screen}>
      <View style={styles.filterRow}>
        {CITIES.map((c) => (
          <TouchableOpacity
            key={c}
            onPress={() => setCity(city === c ? null : c)}
            style={[styles.chip, city === c && styles.chipActive]}
          >
            <Text style={city === c ? styles.chipTextActive : styles.chipText}>{c}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.filterRow}>
        {STATUSES.map((s) => (
          <TouchableOpacity
            key={s}
            onPress={() => setStatus(status === s ? null : s)}
            style={[styles.chip, status === s && styles.chipActive]}
          >
            <Text style={status === s ? styles.chipTextActive : styles.chipText}>{STATUS_LABELS[s]}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.dateRow}>
        <TouchableOpacity style={styles.chip} onPress={() => setShowFromPicker(true)}>
          <Text style={styles.chipText}>От: {dateFrom ? formatDate(dateFrom) : '—'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.chip} onPress={() => setShowToPicker(true)}>
          <Text style={styles.chipText}>До: {dateTo ? formatDate(dateTo) : '—'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.resetChip} onPress={resetFilters}>
          <Text style={styles.resetChipText}>Сбросить</Text>
        </TouchableOpacity>
      </View>

      {showFromPicker && (
        <DateTimePicker
          value={dateFrom || new Date()}
          mode="date"
          onChange={(_, selected) => {
            setShowFromPicker(Platform.OS === 'ios');
            if (selected) setDateFrom(selected);
          }}
        />
      )}
      {showToPicker && (
        <DateTimePicker
          value={dateTo || new Date()}
          mode="date"
          onChange={(_, selected) => {
            setShowToPicker(Platform.OS === 'ios');
            if (selected) setDateTo(selected);
          }}
        />
      )}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : (
        <FlatList
          data={events}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => navigation.navigate('EventDetails', { eventId: item.id })}
            >
              <View style={styles.cardHeader}>
                <Text style={styles.title}>{item.title}</Text>
                {item.isFeatured && <Text style={styles.featuredBadge}>⭐</Text>}
              </View>
              <Text style={styles.cardText}>📍 {item.city} · {item.date}</Text>
              <Text style={styles.cardText}>Статус: {STATUS_LABELS[item.status] || item.status}</Text>
              <Text style={styles.cardText}>👥 Участников: {item.participantsCount}</Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={<Text style={styles.center}>Ничего не найдено</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: spacing.sm, backgroundColor: colors.background },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing.md,
    paddingTop: 4,
  },
  dateRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing.md,
    marginTop: 8,
    marginBottom: 10,
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 6,
    marginBottom: 6,
    flexShrink: 0,
    backgroundColor: colors.card,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.text },
  chipTextActive: { color: '#fff', fontWeight: '600' },
  resetChip: {
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: radius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: colors.dangerLight,
    flexShrink: 0,
  },
  resetChipText: { color: colors.danger, fontWeight: '600' },
  list: { padding: spacing.md },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 4, flex: 1 },
  featuredBadge: { fontSize: 16 },
  cardText: { color: colors.textMuted, marginTop: 2 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  errorText: { color: colors.danger },
});