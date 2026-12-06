import { View, Text, StyleSheet } from 'react-native';

export default function ChatsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>💬</Text>
      <Text style={styles.text}>대화방이 없어요</Text>
      <Text style={styles.sub}>시그널이 성사되면 24시간 대화방이 열려요</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D0D', justifyContent: 'center', alignItems: 'center', gap: 8 },
  emoji: { fontSize: 48, marginBottom: 8 },
  text: { fontSize: 16, color: '#888', fontWeight: '600' },
  sub: { fontSize: 13, color: '#555', textAlign: 'center', paddingHorizontal: 32 },
});
