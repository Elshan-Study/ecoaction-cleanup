import React, { useCallback, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import api from '../api/client';
import { colors, spacing, radius } from '../theme';

type LeaderboardEntry = {
  email: string;
  name: string;
  points: number;
};

const MEDALS = ['🥇', '🥈', '🥉'];

export default function LeaderboardScreen() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      api.get<LeaderboardEntry[]>('/events/leaderboard')
        .then((res) => setEntries(res.data))
        .finally(() => setLoading(false));
    }, [])
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <FlatList
      style={styles.screen}
      data={entries}
      keyExtractor={(item) => item.email}
      contentContainerStyle={styles.list}
      renderItem={({ item, index }) => (
        <View style={[styles.row, index < 3 && styles.rowTop]}>
          <Text style={styles.rank}>{MEDALS[index] || `#${index + 1}`}</Text>
          <View style={styles.info}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.email}>{item.email}</Text>
          </View>
          <Text style={styles.points}>{item.points} 🌱</Text>
        </View>
      )}
      ListEmptyComponent={<Text style={styles.center}>Пока никто не набрал баллов</Text>}
    />
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: colors.background },
  list: { padding: spacing.md },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowTop: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  rank: { fontWeight: '700', width: 36, fontSize: 16, color: colors.text },
  info: { flex: 1 },
  name: { fontWeight: '700', color: colors.text },
  email: { fontSize: 12, color: colors.textMuted },
  points: { fontWeight: '800', fontSize: 16, color: colors.primaryDark },
});