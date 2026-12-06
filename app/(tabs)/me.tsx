import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useEffect, useState } from 'react';
import { supabase } from '../../src/lib/supabase';
import { useRouter } from 'expo-router';
import { Profile } from '../../src/lib/types';

function orientationLabel(score: number | null): string {
  if (score === null) return '플라토닉';
  if (score <= 20) return '온텍';
  if (score <= 40) return '온텍+';
  if (score <= 60) return '깁텍';
  if (score <= 80) return '온깁+';
  return '온깁';
}

export default function MeScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [code, setCode] = useState<string>('');

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session) return;
      const { data: user } = await supabase
        .from('users')
        .select('code, profile')
        .eq('auth_id', data.session.user.id)
        .maybeSingle();
      if (user) {
        setCode(user.code);
        setProfile(user.profile as Profile);
      }
    });
  }, []);

  async function handleLogout() {
    Alert.alert('로그아웃', '정말 로그아웃 할까요?', [
      { text: '취소', style: 'cancel' },
      {
        text: '로그아웃', style: 'destructive',
        onPress: async () => {
          await supabase.auth.signOut();
          router.replace('/login');
        },
      },
    ]);
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* 아바타 플레이스홀더 */}
      <View style={styles.avatarBox}>
        <Text style={styles.avatarPlaceholder}>🧑</Text>
      </View>

      {profile ? (
        <>
          <Text style={styles.nickname}>{profile.nickname}</Text>
          <Text style={styles.code}>코드 {code}</Text>

          <View style={styles.section}>
            <Row label="성향" value={orientationLabel(profile.orientation)} />
            <Row label="지역" value={profile.region} />
            {profile.job ? <Row label="직업" value={profile.job} /> : null}
          </View>

          {profile.bio ? (
            <View style={styles.bioBox}>
              <Text style={styles.bioText}>"{profile.bio}"</Text>
            </View>
          ) : null}

          {(profile.tattoo || profile.smoking || profile.piercing) ? (
            <View style={styles.tagRow}>
              {profile.tattoo && <Chip label="🖊 문신" />}
              {profile.smoking && <Chip label="🚬 담배" />}
              {profile.piercing && <Chip label="💎 피어싱" />}
            </View>
          ) : null}
        </>
      ) : (
        <Text style={styles.loading}>불러오는 중…</Text>
      )}

      <TouchableOpacity style={styles.editBtn} onPress={() => router.push('/profile-setup')}>
        <Text style={styles.editBtnText}>프로필 수정</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>로그아웃</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

function Chip({ label }: { label: string }) {
  return (
    <View style={styles.chip}>
      <Text style={styles.chipText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D0D' },
  content: { alignItems: 'center', padding: 24, paddingBottom: 48, gap: 12 },
  avatarBox: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: '#1A1A1A', justifyContent: 'center', alignItems: 'center',
    marginBottom: 4,
  },
  avatarPlaceholder: { fontSize: 48 },
  nickname: { fontSize: 22, fontWeight: '700', color: '#FFF' },
  code: { fontSize: 12, color: '#555' },
  loading: { color: '#555', marginTop: 32 },
  section: { width: '100%', backgroundColor: '#1A1A1A', borderRadius: 16, overflow: 'hidden', marginTop: 8 },
  row: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#222',
  },
  rowLabel: { fontSize: 14, color: '#888' },
  rowValue: { fontSize: 14, color: '#FFF', fontWeight: '500' },
  bioBox: { width: '100%', backgroundColor: '#1A1A1A', borderRadius: 14, padding: 16 },
  bioText: { color: '#AAA', fontSize: 14, lineHeight: 20, fontStyle: 'italic' },
  tagRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' },
  chip: { backgroundColor: '#1A1A1A', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7 },
  chipText: { color: '#888', fontSize: 13 },
  editBtn: {
    width: '100%', backgroundColor: '#1A1A1A', borderRadius: 14,
    paddingVertical: 16, alignItems: 'center', marginTop: 16,
    borderWidth: 1, borderColor: '#333',
  },
  editBtnText: { color: '#FFF', fontSize: 15, fontWeight: '600' },
  logoutBtn: { paddingVertical: 12 },
  logoutText: { color: '#555', fontSize: 14 },
});
