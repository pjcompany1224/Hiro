import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Alert, TextInput, ActivityIndicator,
} from 'react-native';
import { useState, useEffect } from 'react';
import { supabase } from '../src/lib/supabase';

interface PendingUser {
  id: string;
  code: string;
  created_at: string;
  profile: {
    nickname: string;
    birth_year: number;
    region: string;
  } | null;
}

export default function AdminScreen() {
  const [adminKey, setAdminKey] = useState('');
  const [authed, setAuthed] = useState(false);
  const [users, setUsers] = useState<PendingUser[]>([]);
  const [loading, setLoading] = useState(false);

  async function handleAuth() {
    // 운영자 키는 환경변수로만 검증 (서버 측). 여기선 단순 로컬 체크로 대체
    const key = process.env.EXPO_PUBLIC_ADMIN_KEY;
    if (!key || adminKey !== key) {
      Alert.alert('접근 불가', '운영자 키가 맞지 않아요');
      return;
    }
    setAuthed(true);
    fetchPending();
  }

  async function fetchPending() {
    setLoading(true);
    const { data } = await supabase
      .from('users')
      .select('id, code, created_at, profile')
      .eq('status', 'pending_approval')
      .order('created_at', { ascending: true });
    if (data) setUsers(data as PendingUser[]);
    setLoading(false);
  }

  async function approve(userId: string) {
    const { error } = await supabase
      .from('users')
      .update({ status: 'approved' })
      .eq('id', userId);
    if (error) { Alert.alert('실패', error.message); return; }
    setUsers((prev) => prev.filter((u) => u.id !== userId));
  }

  async function reject(userId: string) {
    Alert.alert('반려', '이 신청을 반려할까요?', [
      { text: '취소', style: 'cancel' },
      {
        text: '반려', style: 'destructive',
        onPress: async () => {
          await supabase.from('users').update({ status: 'rejected' }).eq('id', userId);
          setUsers((prev) => prev.filter((u) => u.id !== userId));
        },
      },
    ]);
  }

  if (!authed) {
    return (
      <View style={styles.authContainer}>
        <Text style={styles.authTitle}>운영자 화면</Text>
        <TextInput
          style={styles.input}
          value={adminKey}
          onChangeText={setAdminKey}
          placeholder="운영자 키 입력"
          placeholderTextColor="#555"
          secureTextEntry
        />
        <TouchableOpacity style={styles.authBtn} onPress={handleAuth}>
          <Text style={styles.authBtnText}>확인</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>승인 대기 ({users.length}명)</Text>
        <TouchableOpacity onPress={fetchPending}>
          <Text style={styles.refresh}>새로고침</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator color="#C084FC" style={{ marginTop: 40 }} />
      ) : users.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>대기 중인 신청이 없어요 ✅</Text>
        </View>
      ) : (
        <FlatList
          data={users}
          keyExtractor={(u) => u.id}
          contentContainerStyle={{ padding: 16, gap: 12 }}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardInfo}>
                <Text style={styles.cardNickname}>{item.profile?.nickname ?? '(이름 없음)'}</Text>
                <Text style={styles.cardSub}>
                  코드 {item.code} · {item.profile?.birth_year}년생 · {item.profile?.region}
                </Text>
                <Text style={styles.cardDate}>
                  {new Date(item.created_at).toLocaleString('ko-KR')}
                </Text>
              </View>
              <View style={styles.cardActions}>
                <TouchableOpacity style={styles.approveBtn} onPress={() => approve(item.id)}>
                  <Text style={styles.approveBtnText}>승인</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.rejectBtn} onPress={() => reject(item.id)}>
                  <Text style={styles.rejectBtnText}>반려</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  authContainer: {
    flex: 1, backgroundColor: '#0D0D0D', justifyContent: 'center',
    alignItems: 'center', padding: 32, gap: 16,
  },
  authTitle: { fontSize: 20, fontWeight: '700', color: '#FFF', marginBottom: 8 },
  input: {
    width: '100%', backgroundColor: '#1A1A1A', borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 14, color: '#FFF', fontSize: 15,
  },
  authBtn: {
    width: '100%', backgroundColor: '#C084FC', borderRadius: 14,
    paddingVertical: 16, alignItems: 'center',
  },
  authBtnText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  container: { flex: 1, backgroundColor: '#0D0D0D' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 20, paddingBottom: 8,
  },
  title: { fontSize: 20, fontWeight: '700', color: '#FFF' },
  refresh: { color: '#C084FC', fontSize: 14 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: '#888', fontSize: 15 },
  card: {
    backgroundColor: '#1A1A1A', borderRadius: 16, padding: 16,
    flexDirection: 'row', alignItems: 'center', gap: 12,
  },
  cardInfo: { flex: 1, gap: 3 },
  cardNickname: { fontSize: 15, fontWeight: '700', color: '#FFF' },
  cardSub: { fontSize: 13, color: '#888' },
  cardDate: { fontSize: 11, color: '#555' },
  cardActions: { flexDirection: 'row', gap: 8 },
  approveBtn: { backgroundColor: '#1A3A2A', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  approveBtnText: { color: '#4CAF50', fontSize: 13, fontWeight: '600' },
  rejectBtn: { backgroundColor: '#3A1A1A', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  rejectBtnText: { color: '#EF5350', fontSize: 13, fontWeight: '600' },
});
