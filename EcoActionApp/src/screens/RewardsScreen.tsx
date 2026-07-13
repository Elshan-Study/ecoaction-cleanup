import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import api from '../api/client';
import { Reward, Redemption, UserPoints } from '../types';
import { useUser } from '../context/UserContext';
import { colors, spacing, radius } from '../theme';

const STATUS_LABELS: Record<string, string> = {
  pending: 'В ожидании',
  fulfilled: 'Выполнено',
};

export default function RewardsScreen() {
  const { user } = useUser();
  const [points, setPoints] = useState<UserPoints | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [redemptions, setRedemptions] = useState<Redemption[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const [pointsRes, rewardsRes, redemptionsRes] = await Promise.all([
      api.get<UserPoints>(`/users/${user.email}/points`),
      api.get<Reward[]>('/rewards'),
      api.get<Redemption[]>(`/users/${user.email}/redemptions`),
    ]);
    setPoints(pointsRes.data);
    setRewards(rewardsRes.data);
    setRedemptions(redemptionsRes.data);
    setLoading(false);
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const handleRedeem = async (reward: Reward) => {
    if (!user) return;
    try {
      await api.post(`/rewards/${reward.id}/redeem`, { userEmail: user.email });
      Alert.alert('Готово', `Обменяно на "${reward.title}"`);
      await load();
    } catch (err: any) {
      Alert.alert('Ошибка', err.response?.data?.error || 'Не удалось обменять');
    }
  };

  if (!user) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>🌱 Зарегистрируйся хотя бы на одно мероприятие, чтобы начать копить баллы</Text>
      </View>
    );
  }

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
      data={rewards}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        <View style={styles.header}>
          <View style={styles.balanceCard}>
            <Text style={styles.balanceLabel}>Твой баланс</Text>
            <Text style={styles.balance}>{points?.balance ?? 0} 🌱</Text>
            <Text style={styles.balanceSub}>Заработано: {points?.earned ?? 0} · Потрачено: {points?.spent ?? 0}</Text>
          </View>
          <Text style={styles.section}>Награды партнёров</Text>
        </View>
      }
      renderItem={({ item }) => {
        const canAfford = (points?.balance ?? 0) >= item.pointsCost && item.stock > 0;
        return (
          <View style={styles.card}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.cardText}>{item.partnerName}</Text>
            <Text style={styles.cardText}>{item.pointsCost} баллов · осталось: {item.stock}</Text>
            <TouchableOpacity
              style={[styles.redeemButton, !canAfford && styles.redeemButtonDisabled]}
              disabled={!canAfford}
              onPress={() => handleRedeem(item)}
            >
              <Text style={[styles.redeemButtonText, !canAfford && styles.redeemButtonTextDisabled]}>
                {item.stock === 0 ? 'Нет в наличии' : 'Обменять'}
              </Text>
            </TouchableOpacity>
          </View>
        );
      }}
      ListFooterComponent={
        <View style={styles.header}>
          <Text style={styles.section}>Твои обмены</Text>
          {redemptions.length === 0 ? (
            <Text style={styles.cardText}>Пока пусто</Text>
          ) : (
            redemptions.map((r) => (
              <View key={r.id} style={styles.redemptionRow}>
                <Text style={styles.cardText}>{r.rewardTitle} — {r.pointsSpent} баллов</Text>
                <Text style={styles.redemptionStatus}>{STATUS_LABELS[r.status] || r.status}</Text>
              </View>
            ))
          )}
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: colors.background },
  emptyText: { textAlign: 'center', color: colors.textMuted },
  list: { padding: spacing.md },
  header: { marginBottom: spacing.md },
  balanceCard: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.sm,
  },
  balanceLabel: { color: colors.primaryLight, fontSize: 13 },
  balance: { fontSize: 32, fontWeight: '800', color: '#fff', marginVertical: 4 },
  balanceSub: { color: colors.primaryLight, fontSize: 13 },
  section: { fontWeight: '700', color: colors.text, marginTop: spacing.md, marginBottom: spacing.sm, fontSize: 15 },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 4 },
  cardText: { color: colors.textMuted, marginTop: 2 },
  redeemButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.sm,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  redeemButtonDisabled: { backgroundColor: colors.border },
  redeemButtonText: { color: '#fff', fontWeight: '700' },
  redeemButtonTextDisabled: { color: colors.textMuted },
  redemptionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  redemptionStatus: { color: colors.primary, fontWeight: '600', fontSize: 12 },
});