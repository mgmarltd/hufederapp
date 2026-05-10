import React from 'react';
import { Platform, View } from 'react-native';
import { createBottomTabNavigator, BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Pressable, Text, StyleSheet } from 'react-native';

import { MainTabParamList, RootStackParamList } from './types';
import { HomeScreen } from '../screens/main/HomeScreen';
import { FeedScreen } from '../screens/main/FeedScreen';
import { MembersScreen } from '../screens/main/MembersScreen';
import { DuesScreen } from '../screens/main/DuesScreen';
import { ProfileScreen } from '../screens/main/ProfileScreen';
import { ArticleScreen } from '../screens/main/ArticleScreen';
import { MemberProfileScreen } from '../screens/main/MemberProfileScreen';
import { colors, font, radius, spacing, shadow } from '../theme';

const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

const ICONS: Record<keyof MainTabParamList, { active: keyof typeof Ionicons.glyphMap; inactive: keyof typeof Ionicons.glyphMap; label: string }> = {
  Home:    { active: 'home',           inactive: 'home-outline',           label: 'Ana Sayfa' },
  Feed:    { active: 'reader',         inactive: 'reader-outline',         label: 'Feed' },
  Members: { active: 'people',         inactive: 'people-outline',         label: 'Üyeler' },
  Dues:    { active: 'wallet',         inactive: 'wallet-outline',         label: 'Aidat' },
  Profile: { active: 'person',         inactive: 'person-outline',         label: 'Profil' },
};

function CustomTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.tabBarWrap, { paddingBottom: Math.max(insets.bottom, spacing(2)) }]}>
      <View style={styles.tabBar}>
        {state.routes.map((route, i) => {
          const focused = state.index === i;
          const cfg = ICONS[route.name as keyof MainTabParamList];
          return (
            <Pressable
              key={route.key}
              onPress={() => {
                const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!focused && !event.defaultPrevented) navigation.navigate(route.name as never);
              }}
              style={styles.tabItem}
            >
              <Ionicons
                name={focused ? cfg.active : cfg.inactive}
                size={22}
                color={focused ? colors.text : colors.textFaint}
              />
              <Text style={[styles.tabLabel, focused && { color: colors.text, fontWeight: '700' }]}>
                {cfg.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={props => <CustomTabBar {...props} />}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Feed" component={FeedScreen} />
      <Tab.Screen name="Members" component={MembersScreen} />
      <Tab.Screen name="Dues" component={DuesScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export function MainNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Screen name="Tabs" component={Tabs} />
      <Stack.Screen name="Article" component={ArticleScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="MemberProfile" component={MemberProfileScreen} options={{ presentation: 'modal' }} />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBarWrap: {
    position: 'absolute',
    left: spacing(3),
    right: spacing(3),
    bottom: 0,
    backgroundColor: 'transparent',
  },
  tabBar: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    flexDirection: 'row',
    paddingVertical: spacing(2),
    paddingHorizontal: spacing(2),
    ...shadow.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing(1.5),
    gap: 2,
  },
  tabLabel: { ...font.tiny, color: colors.textFaint, fontWeight: '500' },
});
