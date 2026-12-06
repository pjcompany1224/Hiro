import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useEffect, useState } from 'react';
import { supabase } from '../../src/lib/supabase';
import { Theme } from '../../src/lib/types';
import { useRouter } from 'expo-router';

function ThemeCard({ theme }: { theme: Theme }) {
  const router = useRouter();
  const startsAt = new Date(theme.starts_at);
  const timeStr = startsAt.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
  const dateStr = startsAt.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
  const isFull = theme.current_participants >= theme.max_participants;

  return (
    <TouchableOpacity
      style={[styles.card, isFull && styles.cardFull]}
      activeOpacity={0.8}
      onPress={() => router.push({ pathname: '/theme-detail', params: { id: theme.id } })}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>{theme.title}</Text>
        <View style={[styles.badge, isFull && styles.badgeFull]}>
          <Text style={styles.badgeText}>{isFull ? '마감' : '신청 가능'}</Text>
        </View>
      </View>
      <Text style={styles.cardDesc} numberOfLines={2}>{theme.description}</Text>
      <View style={styles.cardFooter}>
        <Text style={styles.cardTime}>📅 {dateStr} {timeStr}</Text>
        <Text style={styles.cardPeople}>
          👥 {theme.current_participants}/{theme.max_participants}명
        </Text>
      </View>
    </TouchableOpacity>
  );
}

export default function ThemesScreen() {
  const [themes, setThemes] = useState<Theme[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  async function fetchThemes() {
    const { data } = await supabase
      .from('themes')
      .select('*')
      .gte('starts_at', new Date().toISOString())
      .order('starts_at', { ascending: true })
      .limit(20);
    if (data) setThemes(data as Theme[]);
  }

  useEffect(() => { fetchThemes(); }, []);

  async function onRefresh() {
    setRefreshing(true);
    await fetchThemes();
    setRefreshing(false);
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#C084FC" />}
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>다가오는 소개팅</Text>
        <TouchableOpacity
          style={styles.createBtn}
          onPress={() => router.push('/theme-create')}
          activeOpacity={0.8}
        >
          <Text style={styles.createBtnText}>+ 방 열기</Text>
        </TouchableOpacity>
      </View>

      {themes.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>🌙</Text>
          <Text style={styles.emptyText}>아직 열린 방이 없어요</Text>
          <Text style={styles.emptySubText}>첫 번째로 방을 열어볼까요?</Text>
        </View>
      ) : (
        themes.map((t) => <ThemeCard key={t.id} theme={t} />)
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D0D' },
  content: { padding: 20, gap: 12, paddingBottom: 32 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  headerTitle: { fontSize: 22, fontWeight: '700', color: '#FFF' },
  createBtn: { backgroundColor: '#2D1B4E', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  createBtnText: { color: '#C084FC', fontSize: 14, fontWeight: '600' },
  card: {
    backgroundColor: '#1A1A1A', borderRadius: 16,
    padding: 18, gap: 8, borderWidth: 1, borderColor: '#222',
  },
  cardFull: { opacity: 0.6 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#FFF', flex: 1 },
  badge: { backgroundColor: '#1A3A1A', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgeFull: { backgroundColor: '#2A1A1A' },
  badgeText: { fontSize: 12, color: '#4CAF50', fontWeight: '600' },
  cardDesc: { fontSize: 13, color: '#888', lineHeight: 18 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  cardTime: { fontSize: 12, color: '#666' },
  cardPeople: { fontSize: 12, color: '#666' },
  empty: { flex: 1, alignItems: 'center', paddingTop: 80, gap: 8 },
  emptyIcon: { fontSize: 48 },
  emptyText: { fontSize: 16, color: '#888', fontWeight: '600' },
  emptySubText: { fontSize: 13, color: '#555' },
});
