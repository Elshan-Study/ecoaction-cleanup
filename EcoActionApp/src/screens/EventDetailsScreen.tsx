import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet, ScrollView, Alert } from 'react-native';
import { useRoute, RouteProp } from '@react-navigation/native';
import api from '../api/client';
import { Event, Participant } from '../types';
import { EventsStackParamList } from '../navigation/AppNavigator';
import { useUser } from '../context/UserContext';
import { colors, spacing, radius } from '../theme';

type RouteType = RouteProp<EventsStackParamList, 'EventDetails'>;

const WASTE_TYPES = ['plastic', 'glass', 'metal', 'paper', 'organic', 'other'] as const;

const STATUS_LABELS: Record<string, string> = {
  upcoming: 'Скоро',
  ongoing: 'Идёт сейчас',
  completed: 'Завершено',
  cancelled: 'Отменено',
};

export default function EventDetailsScreen() {
  const { params } = useRoute<RouteType>();
  const { user, saveUser } = useUser();

  const [event, setEvent] = useState<Event | null>(null);
  const [myParticipant, setMyParticipant] = useState<Participant | null>(null);
  const [loading, setLoading] = useState(true);

  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');

  const [wasteType, setWasteType] = useState<typeof WASTE_TYPES[number]>('plastic');
  const [kg, setKg] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const [eventRes, participantsRes] = await Promise.all([
      api.get<Event>(`/events/${params.eventId}`),
      api.get<Participant[]>(`/events/${params.eventId}/participants`),
    ]);
    setEvent(eventRes.data);
    if (user) {
      const mine = participantsRes.data.find((p) => p.email === user.email);
      setMyParticipant(mine || null);
    }
    setLoading(false);
  }, [params.eventId, user]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSaveProfile = async () => {
    if (!nameInput || !emailInput) return;
    await saveUser({ name: nameInput, email: emailInput });
  };

  const handleRegister = async () => {
    if (!user) return;
    try {
      await api.post(`/events/${params.eventId}/register`, {
        name: user.name,
        email: user.email,
      });
      await load();
    } catch (err: any) {
      Alert.alert('Ошибка', err.response?.data?.error || 'Не удалось зарегистрироваться');
    }
  };

  const handleLogWaste = async () => {
    if (!user || !kg) return;
    try {
      await api.post(`/events/${params.eventId}/log-waste`, {
        type: wasteType,
        kg: Number(kg),
        loggedBy: user.email,
      });
      setKg('');
      await load();
    } catch (err: any) {
      Alert.alert('Ошибка', err.response?.data?.error || 'Не удалось внести данные');
    }
  };

  if (loading || !event) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>{event.title}</Text>
        <Text style={styles.description}>{event.description}</Text>

        <View style={styles.infoGrid}>
          <Text style={styles.infoItem}>📍 {event.city} · {event.location}</Text>
          <Text style={styles.infoItem}>📅 {event.date}</Text>
          <Text style={styles.infoItem}>Статус: {STATUS_LABELS[event.status] || event.status}</Text>
          <Text style={styles.infoItem}>♻️ Собрано: {event.totalWasteKg} кг</Text>
          <Text style={styles.infoItem}>👥 Участников: {event.participantsCount}</Text>
        </View>
      </View>

      {!user ? (
        <View style={styles.card}>
          <Text style={styles.section}>Представься, чтобы участвовать</Text>
          <TextInput
            placeholder="Имя"
            placeholderTextColor={colors.textMuted}
            value={nameInput}
            onChangeText={setNameInput}
            style={styles.input}
          />
          <TextInput
            placeholder="Email"
            placeholderTextColor={colors.textMuted}
            value={emailInput}
            onChangeText={setEmailInput}
            autoCapitalize="none"
            keyboardType="email-address"
            style={styles.input}
          />
          <TouchableOpacity style={styles.primaryButton} onPress={handleSaveProfile}>
            <Text style={styles.primaryButtonText}>Сохранить</Text>
          </TouchableOpacity>
        </View>
      ) : !myParticipant ? (
        <View style={styles.card}>
          <Text style={styles.section}>Ты пока не зарегистрирован</Text>
          <TouchableOpacity style={styles.primaryButton} onPress={handleRegister}>
            <Text style={styles.primaryButtonText}>Зарегистрироваться</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.card}>
          <View style={styles.pointsBadge}>
            <Text style={styles.pointsBadgeText}>🌱 Твои баллы за это событие: {myParticipant.points}</Text>
          </View>

          <Text style={styles.section}>Внести собранный мусор</Text>
          <View style={styles.row}>
            {WASTE_TYPES.map((t) => (
              <TouchableOpacity
                key={t}
                onPress={() => setWasteType(t)}
                style={[styles.chip, wasteType === t && styles.chipActive]}
              >
                <Text style={wasteType === t ? styles.chipTextActive : styles.chipText}>{t}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TextInput
            placeholder="Кг"
            placeholderTextColor={colors.textMuted}
            value={kg}
            onChangeText={setKg}
            keyboardType="numeric"
            style={styles.input}
          />
          <TouchableOpacity style={styles.primaryButton} onPress={handleLogWaste}>
            <Text style={styles.primaryButtonText}>Добавить</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.lg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: { fontSize: 20, fontWeight: '700', color: colors.text, marginBottom: 6 },
  description: { color: colors.textMuted, marginBottom: spacing.md },
  infoGrid: { gap: 4 },
  infoItem: { color: colors.text, marginBottom: 4 },
  section: { fontWeight: '700', color: colors.text, marginBottom: spacing.sm, fontSize: 15 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: 10,
    marginBottom: spacing.sm,
    color: colors.text,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: spacing.sm },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
    flexShrink: 0,
    backgroundColor: colors.card,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.text },
  chipTextActive: { color: '#fff', fontWeight: '600' },
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.sm,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryButtonText: { color: '#fff', fontWeight: '700' },
  pointsBadge: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.sm,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  pointsBadgeText: { color: colors.primaryDark, fontWeight: '600' },
});