import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, Alert, Switch,
} from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { supabase } from '../src/lib/supabase';
import { OrientationScore } from '../src/lib/types';

const LIFESTYLE_OPTIONS = ['아침형', '야행성', '집순이', '활동파', '반려동물', '술 즐겨요', '술 안 해요'];
const HOBBY_OPTIONS = ['독서', '게임', '운동', '요리', '음악', '여행', '영화', '그림', '공연'];

function Tag({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity
      style={[styles.tag, selected && styles.tagSelected]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Text style={[styles.tagText, selected && styles.tagTextSelected]}>{label}</Text>
    </TouchableOpacity>
  );
}

function OrientationSlider({
  value, onChange,
}: {
  value: OrientationScore;
  onChange: (v: OrientationScore) => void;
}) {
  const isPlatonic = value === null;
  const score = isPlatonic ? 50 : value;

  return (
    <View style={styles.orientationBox}>
      <View style={styles.orientationRow}>
        <Text style={styles.orientationLabel}>플라토닉</Text>
        <Switch
          value={isPlatonic}
          onValueChange={(v) => onChange(v ? null : 50)}
          trackColor={{ true: '#C084FC', false: '#333' }}
          thumbColor="#FFF"
        />
      </View>

      {!isPlatonic && (
        <>
          <View style={styles.sliderLabelRow}>
            <Text style={styles.sliderEnd}>온텍</Text>
            <Text style={styles.sliderMid}>깁텍</Text>
            <Text style={styles.sliderEnd}>온깁</Text>
          </View>
          {/* 간단한 커스텀 슬라이더 (Expo managed에서 @react-native-community/slider 없이) */}
          <View style={styles.sliderTrack}>
            <View style={[styles.sliderFill, { width: `${score}%` }]} />
            {[-20, -10, 0, 10, 20].map((offset) => {
              const val = Math.max(0, Math.min(100, score + offset));
              return (
                <TouchableOpacity
                  key={offset}
                  onPress={() => onChange(val)}
                  style={[styles.sliderStep, { left: `${val}%` as any }]}
                />
              );
            })}
          </View>
          <View style={styles.sliderButtons}>
            {[0, 25, 50, 75, 100].map((v) => (
              <TouchableOpacity
                key={v}
                style={[styles.sliderBtn, score === v && styles.sliderBtnActive]}
                onPress={() => onChange(v)}
              >
                <Text style={[styles.sliderBtnText, score === v && styles.sliderBtnTextActive]}>
                  {v === 0 ? '온텍' : v === 25 ? '온텍+' : v === 50 ? '깁텍' : v === 75 ? '온깁+' : '온깁'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}
    </View>
  );
}

export default function ProfileSetupScreen() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);

  const [nickname, setNickname] = useState('');
  const [birthYear, setBirthYear] = useState('');
  const [region, setRegion] = useState('');
  const [job, setJob] = useState('');
  const [lifestyle, setLifestyle] = useState<string[]>([]);
  const [hobbies, setHobbies] = useState<string[]>([]);
  const [orientation, setOrientation] = useState<OrientationScore>(50);
  const [tattoo, setTattoo] = useState(false);
  const [smoking, setSmoking] = useState(false);
  const [piercing, setPiercing] = useState(false);
  const [bio, setBio] = useState('');

  function toggleTag(list: string[], setList: (v: string[]) => void, tag: string) {
    setList(list.includes(tag) ? list.filter((t) => t !== tag) : [...list, tag]);
  }

  async function handleSubmit() {
    const year = parseInt(birthYear);
    if (!nickname.trim()) return Alert.alert('닉네임을 입력해주세요');
    if (!year || year < 1900 || year > 2007) return Alert.alert('출생연도를 확인해주세요 (만 19세 이상)');
    if (!region.trim()) return Alert.alert('거주 지역을 입력해주세요');

    setLoading(true);
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { router.replace('/login'); return; }

    const { error } = await supabase.from('users').upsert({
      auth_id: session.user.id,
      status: 'pending_approval',
      profile: {
        nickname, birth_year: year, region, job, lifestyle, hobbies,
        orientation, tattoo, smoking, piercing, bio,
        avatar: { hair: 'default', top: 'default', bottom: 'default', shoes: 'default' },
      },
    }, { onConflict: 'auth_id' });

    setLoading(false);
    if (error) { Alert.alert('저장 실패', error.message); return; }
    router.replace('/pending');
  }

  const steps = [
    // 0: 기본 정보
    <View key="basic" style={styles.stepContent}>
      <Text style={styles.stepTitle}>기본 정보</Text>
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>닉네임</Text>
        <TextInput
          style={styles.input}
          value={nickname}
          onChangeText={setNickname}
          placeholder="앱에서 사용할 이름"
          placeholderTextColor="#555"
          maxLength={12}
        />
      </View>
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>출생연도</Text>
        <TextInput
          style={styles.input}
          value={birthYear}
          onChangeText={setBirthYear}
          placeholder="예: 1995"
          placeholderTextColor="#555"
          keyboardType="number-pad"
          maxLength={4}
        />
      </View>
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>거주 지역</Text>
        <TextInput
          style={styles.input}
          value={region}
          onChangeText={setRegion}
          placeholder="예: 서울, 부산"
          placeholderTextColor="#555"
        />
      </View>
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>직업 (선택)</Text>
        <TextInput
          style={styles.input}
          value={job}
          onChangeText={setJob}
          placeholder="예: 디자이너, 학생"
          placeholderTextColor="#555"
        />
      </View>
    </View>,

    // 1: 라이프스타일 & 취미
    <View key="lifestyle" style={styles.stepContent}>
      <Text style={styles.stepTitle}>라이프스타일</Text>
      <View style={styles.tagRow}>
        {LIFESTYLE_OPTIONS.map((t) => (
          <Tag key={t} label={t} selected={lifestyle.includes(t)}
            onPress={() => toggleTag(lifestyle, setLifestyle, t)} />
        ))}
      </View>
      <Text style={[styles.stepTitle, { marginTop: 24 }]}>취미</Text>
      <View style={styles.tagRow}>
        {HOBBY_OPTIONS.map((t) => (
          <Tag key={t} label={t} selected={hobbies.includes(t)}
            onPress={() => toggleTag(hobbies, setHobbies, t)} />
        ))}
      </View>
    </View>,

    // 2: 성향
    <View key="orientation" style={styles.stepContent}>
      <Text style={styles.stepTitle}>성향</Text>
      <Text style={styles.stepDesc}>
        온텍은 T 성향, 온깁은 G 성향이에요.{'\n'}
        스펙트럼에서 나를 가장 잘 나타내는 위치를 골라요.
      </Text>
      <OrientationSlider value={orientation} onChange={setOrientation} />

      <Text style={[styles.stepTitle, { marginTop: 28 }]}>문담피 (참고용)</Text>
      <Text style={styles.stepDesc}>상대에게 나를 보여주는 스타일 정보예요.</Text>
      <View style={styles.toggleRow}>
        {[
          { label: '문신', value: tattoo, set: setTattoo },
          { label: '담배', value: smoking, set: setSmoking },
          { label: '피어싱', value: piercing, set: setPiercing },
        ].map(({ label, value, set }) => (
          <View key={label} style={styles.toggleItem}>
            <Text style={styles.toggleLabel}>{label}</Text>
            <Switch value={value} onValueChange={set}
              trackColor={{ true: '#C084FC', false: '#333' }} thumbColor="#FFF" />
          </View>
        ))}
      </View>
    </View>,

    // 3: 한 줄 소개
    <View key="bio" style={styles.stepContent}>
      <Text style={styles.stepTitle}>한 줄 소개</Text>
      <Text style={styles.stepDesc}>대화 상대에게만 보여요.</Text>
      <TextInput
        style={[styles.input, styles.bioInput]}
        value={bio}
        onChangeText={setBio}
        placeholder="나를 한 문장으로 소개해요"
        placeholderTextColor="#555"
        multiline
        maxLength={80}
      />
      <Text style={styles.charCount}>{bio.length}/80</Text>
    </View>,
  ];

  return (
    <View style={styles.container}>
      {/* 진행 바 */}
      <View style={styles.progressBar}>
        {steps.map((_, i) => (
          <View key={i} style={[styles.progressDot, i <= step && styles.progressDotActive]} />
        ))}
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {steps[step]}
      </ScrollView>

      <View style={styles.footer}>
        {step > 0 && (
          <TouchableOpacity style={styles.backBtn} onPress={() => setStep(step - 1)}>
            <Text style={styles.backBtnText}>이전</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.nextBtn, step === 0 && { flex: 1 }]}
          onPress={step < steps.length - 1 ? () => setStep(step + 1) : handleSubmit}
          activeOpacity={0.85}
          disabled={loading}
        >
          <Text style={styles.nextBtnText}>
            {step < steps.length - 1 ? '다음' : loading ? '저장 중…' : '완료'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D0D' },
  progressBar: {
    flexDirection: 'row', gap: 6, paddingHorizontal: 24, paddingTop: 56, paddingBottom: 8,
  },
  progressDot: {
    flex: 1, height: 3, borderRadius: 2, backgroundColor: '#333',
  },
  progressDotActive: { backgroundColor: '#C084FC' },
  scroll: { flex: 1 },
  scrollContent: { padding: 24, paddingBottom: 16 },
  stepContent: { gap: 16 },
  stepTitle: { fontSize: 20, fontWeight: '700', color: '#FFF' },
  stepDesc: { fontSize: 14, color: '#888', lineHeight: 20 },
  inputGroup: { gap: 6 },
  inputLabel: { fontSize: 13, color: '#888', marginLeft: 2 },
  input: {
    backgroundColor: '#1A1A1A', borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 14,
    color: '#FFF', fontSize: 15,
  },
  bioInput: { minHeight: 100, textAlignVertical: 'top' },
  charCount: { fontSize: 12, color: '#555', textAlign: 'right' },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 20, backgroundColor: '#1A1A1A',
    borderWidth: 1, borderColor: '#333',
  },
  tagSelected: { backgroundColor: '#2D1B4E', borderColor: '#C084FC' },
  tagText: { fontSize: 13, color: '#888' },
  tagTextSelected: { color: '#C084FC', fontWeight: '600' },
  orientationBox: { backgroundColor: '#1A1A1A', borderRadius: 16, padding: 16, gap: 12 },
  orientationRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orientationLabel: { fontSize: 15, color: '#FFF', fontWeight: '600' },
  sliderLabelRow: { flexDirection: 'row', justifyContent: 'space-between' },
  sliderEnd: { fontSize: 12, color: '#888' },
  sliderMid: { fontSize: 12, color: '#888' },
  sliderTrack: {
    height: 4, backgroundColor: '#333', borderRadius: 2,
    marginVertical: 8, position: 'relative',
  },
  sliderFill: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: '#C084FC', borderRadius: 2 },
  sliderStep: {
    position: 'absolute', top: -8, width: 20, height: 20,
    marginLeft: -10, borderRadius: 10,
  },
  sliderButtons: { flexDirection: 'row', justifyContent: 'space-between' },
  sliderBtn: { paddingVertical: 6, paddingHorizontal: 8, borderRadius: 8 },
  sliderBtnActive: { backgroundColor: '#2D1B4E' },
  sliderBtnText: { fontSize: 12, color: '#666' },
  sliderBtnTextActive: { color: '#C084FC', fontWeight: '600' },
  toggleRow: { flexDirection: 'row', gap: 16 },
  toggleItem: {
    flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#1A1A1A', borderRadius: 12, padding: 12,
  },
  toggleLabel: { fontSize: 14, color: '#FFF' },
  footer: {
    flexDirection: 'row', gap: 12, padding: 24, paddingBottom: 36,
  },
  backBtn: {
    flex: 1, backgroundColor: '#1A1A1A', borderRadius: 14,
    paddingVertical: 16, alignItems: 'center',
  },
  backBtnText: { color: '#888', fontSize: 15, fontWeight: '600' },
  nextBtn: {
    flex: 2, backgroundColor: '#C084FC', borderRadius: 14,
    paddingVertical: 16, alignItems: 'center',
  },
  nextBtnText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
});
