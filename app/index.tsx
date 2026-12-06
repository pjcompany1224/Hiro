import { Redirect } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import { useSession } from '../src/hooks/useSession';
import { useEffect, useState } from 'react';
import { supabase } from '../src/lib/supabase';
import { UserStatus } from '../src/lib/types';

export default function Index() {
  const { session, loading } = useSession();
  const [userStatus, setUserStatus] = useState<UserStatus | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);

  useEffect(() => {
    if (!session) return;
    setStatusLoading(true);
    supabase
      .from('users')
      .select('status')
      .eq('auth_id', session.user.id)
      .maybeSingle()
      .then(({ data }) => {
        setUserStatus((data?.status as UserStatus) ?? null);
        setStatusLoading(false);
      });
  }, [session]);

  if (loading || statusLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0D0D0D' }}>
        <ActivityIndicator color="#C084FC" />
      </View>
    );
  }

  if (!session) return <Redirect href="/login" />;
  if (!userStatus || userStatus === 'new') return <Redirect href="/profile-setup" />;
  if (userStatus === 'profiled' || userStatus === 'pending_approval') return <Redirect href="/pending" />;
  return <Redirect href="/(tabs)" />;
}
