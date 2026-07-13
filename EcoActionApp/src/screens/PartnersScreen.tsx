import React, { useCallback, useState } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import api from '../api/client';
import { colors, spacing, radius } from '../theme';

type Partner = {
  id: string;
  name: string;
  city: string;
  category: string;
  isFeatured: boolean;
  createdAt: string;
};

export default function PartnersScreen() {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [category, setCategory] = useState('');

  const [openRewardFormFor, setOpenRewardFormFor] = useState<string | null>(null);
  const [rewardTitle, setRewardTitle] = useState('');
  const [rewardCost, setRewardCost] = useState('');
  const [rewardStock, setRewardStock] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    api.get<Partner[]>('/partners')
      .then((res) => setPartners(res.data))
      .finally(() => setLoading(false));
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const handleCreatePartner = async () => {
    if (!name || !city) {
      Alert.alert('Ошибка', 'Название и город обязательны');
      return;
    }
    try {
      await api.post('/partners', { name, city, category: category || undefined });
      setName('');
      setCity('');
      setCategory('');
      await load();
    } catch (err: any) {
      Alert.alert('Ошибка', err.response?.data?.error || 'Не удалось зарегистрировать партнёра');
    }
  };

  const resetRewardForm = () => {
    setOpenRewardFormFor(null);
    setRewardTitle('');
    setRewardCost('');
    setRewardStock('');
  };

  const handleCreateReward = async (partnerId: string) => {
    if (!rewardTitle || !rewardCost) {
      Alert.alert('Ошибка', 'Название и цена в баллах обязательны');
      return;
    }
    try {
      await api.post('/rewards', {
        partnerId,
        title: rewardTitle,
        pointsCost: Number(rewardCost),
        stock: rewardStock ? Number(rewardStock) : undefined,
      });
      Alert.alert('Готово', 'Награда добавлена');
      resetRewardForm();
    } catch (err: any) {
      Alert.alert('Ошибка', err.response?.data?.error || 'Не удалось добавить награду');
    }
  };

  return (
    <FlatList
      style={styles.screen}
      data={partners}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        <View style={styles.form}>
          <Text style={styles.section}>Стать партнёром</Text>
          <View style={styles.card}>
            <TextInput
              placeholder="Название"
              placeholderTextColor={colors.textMuted}
              value={name}
              onChangeText={setName}
              style={styles.input}
            />
            <TextInput
              placeholder="Город"
              placeholderTextColor={colors.textMuted}
              value={city}
              onChangeText={setCity}
              style={styles.input}
            />
            <TextInput
              placeholder="Категория (необязательно)"
              placeholderTextColor={colors.textMuted}
              value={category}
              onChangeText={setCategory}
              style={styles.input}
            />
            <TouchableOpacity style={styles.primaryButton} onPress={handleCreatePartner}>
              <Text style={styles.primaryButtonText}>Зарегистрировать</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.section}>Партнёры</Text>
          {loading && <ActivityIndicator size="large" color={colors.primary} />}
        </View>
      }
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.title}>{item.name} {item.isFeatured ? '⭐' : ''}</Text>
          <Text style={styles.cardText}>{item.city} · {item.category}</Text>

          {openRewardFormFor === item.id ? (
            <View style={styles.rewardForm}>
              <TextInput
                placeholder="Название награды"
                placeholderTextColor={colors.textMuted}
                value={rewardTitle}
                onChangeText={setRewardTitle}
                style={styles.input}
              />
              <TextInput
                placeholder="Цена в баллах"
                placeholderTextColor={colors.textMuted}
                value={rewardCost}
                onChangeText={setRewardCost}
                keyboardType="numeric"
                style={styles.input}
              />
              <TextInput
                placeholder="Кол-во (необязательно)"
                placeholderTextColor={colors.textMuted}
                value={rewardStock}
                onChangeText={setRewardStock}
                keyboardType="numeric"
                style={styles.input}
              />
              <View style={styles.rewardFormButtons}>
                <TouchableOpacity style={styles.secondaryButton} onPress={resetRewardForm}>
                  <Text style={styles.secondaryButtonText}>Отмена</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.primaryButtonSmall} onPress={() => handleCreateReward(item.id)}>
                  <Text style={styles.primaryButtonText}>Добавить</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity onPress={() => setOpenRewardFormFor(item.id)}>
              <Text style={styles.addRewardLink}>+ Добавить награду</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
      ListEmptyComponent={!loading ? <Text style={styles.cardText}>Партнёров пока нет</Text> : null}
    />
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.background },
  list: { padding: spacing.md },
  form: { marginBottom: spacing.sm },
  section: { fontWeight: '700', color: colors.text, marginTop: spacing.md, marginBottom: spacing.sm, fontSize: 15 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: 10,
    marginBottom: spacing.sm,
    color: colors.text,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 4 },
  cardText: { color: colors.textMuted },
  addRewardLink: { color: colors.primary, marginTop: spacing.sm, fontWeight: '600' },
  rewardForm: { marginTop: spacing.sm },
  rewardFormButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.sm,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryButtonSmall: {
    backgroundColor: colors.primary,
    borderRadius: radius.sm,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  primaryButtonText: { color: '#fff', fontWeight: '700' },
  secondaryButton: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  secondaryButtonText: { color: colors.textMuted, fontWeight: '600' },
});