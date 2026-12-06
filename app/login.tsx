import { View, Text, TouchableOpacity, StyleSheet, Image, Alert } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as AuthSession from 'expo-auth-session';
import { useRouter } from 'expo-router';
import { supabase } from '../src/lib/supabase';

WebBrowser.maybeCompleteAuthSession();

const KAKAO_CLIENT_ID = process.env.EXPO_PUBLIC_KAKAO_CLIENT_ID ?? '';
const redirectUri = AuthSession.makeRedirectUri({ scheme: 'hiro', path: 'auth' });

export default function LoginScreen() {
  const router = useRouter();

  async function handleKakaoLogin() {
    if (!KAKAO_CLIENT_ID) {
      Alert.alert('설정 필요', '카카오 앱 키가 설정되지 않았어요.\n.env에 EXPO_PUBLIC_KAKAO_CLIENT_ID를 넣어주세요.');
      return;
    }

    try {
      const authUrl =
        `https://kauth.kakao.com/oauth/authorize` +
        `?response_type=code` +
        `&client_id=${KAKAO_CLIENT_ID}` +
        `&redirect_uri=${encodeURIComponent(redirectUri)}` +
        `&scope=openid,account_email`;

      const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUri);
      if (result.type !== 'success') return;

      const code = new URL(result.url).searchParams.get('code');
      if (!code) return;

      // Supabase Edge Function을 통해 카카오 토큰 교환 & 로그인
      const { data, error } = await supabase.functions.invoke('kakao-auth', {
        body: { code, redirect_uri: redirectUri },
      });

      if (error || !data?.access_token) {
        Alert.alert('로그인 실패', '잠시 후 다시 시도해주세요.');
        return;
      }

      await supabase.auth.setSession({
        access_token: data.access_token,
        refresh_token: data.refresh_token,
      });

      router.replace('/');
    } catch (e) {
      Alert.alert('오류', '로그인 중 문제가 생겼어요.');
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.logo}>히로</Text>
        <Text style={styles.tagline}>목소리로 먼저 만나요</Text>
      </View>

      <View style={styles.bottom}>
        <TouchableOpacity style={styles.kakaoButton} onPress={handleKakaoLogin} activeOpacity={0.85}>
          <View style={styles.kakaoInner}>
            <Text style={styles.kakaoIcon}>💬</Text>
            <Text style={styles.kakaoText}>카카오로 시작하기</Text>
          </View>
        </TouchableOpacity>
        <Text style={styles.notice}>만 19세 이상만 이용할 수 있어요</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D0D',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 100,
    paddingBottom: 48,
  },
  hero: {
    alignItems: 'center',
    gap: 12,
  },
  logo: {
    fontSize: 56,
    fontWeight: '800',
    color: '#C084FC',
    letterSpacing: -1,
  },
  tagline: {
    fontSize: 16,
    color: '#888',
    letterSpacing: 0.5,
  },
  bottom: {
    gap: 16,
    alignItems: 'center',
  },
  kakaoButton: {
    width: '100%',
    backgroundColor: '#FEE500',
    borderRadius: 14,
    paddingVertical: 16,
  },
  kakaoInner: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  kakaoIcon: {
    fontSize: 20,
  },
  kakaoText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#191919',
  },
  notice: {
    fontSize: 12,
    color: '#555',
  },
});
