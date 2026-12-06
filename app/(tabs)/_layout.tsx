import { Tabs } from 'expo-router';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: '#0D0D0D' },
        headerTintColor: '#FFF',
        tabBarStyle: {
          backgroundColor: '#111',
          borderTopColor: '#222',
        },
        tabBarActiveTintColor: '#C084FC' as string,
        tabBarInactiveTintColor: '#555' as string,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: '소개팅', tabBarLabel: '소개팅', tabBarIcon: ({ color }) => <TabIcon emoji="🎯" color={color} /> }}
      />
      <Tabs.Screen
        name="chats"
        options={{ title: '대화', tabBarLabel: '대화', tabBarIcon: ({ color }) => <TabIcon emoji="💬" color={color} /> }}
      />
      <Tabs.Screen
        name="me"
        options={{ title: '나', tabBarLabel: '나', tabBarIcon: ({ color }) => <TabIcon emoji="👤" color={color} /> }}
      />
    </Tabs>
  );
}

function TabIcon({ emoji, color }: { emoji: string; color: unknown }) {
  const { Text } = require('react-native');
  return <Text style={{ fontSize: 20, opacity: color === '#C084FC' ? 1 : 0.5 }}>{emoji}</Text>;
}
