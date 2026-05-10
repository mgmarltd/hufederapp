import type { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Login: { info?: string } | undefined;
  SignupStep1: undefined;
  SignupStep2: undefined;
  SignupStep3: undefined;
  SignupStep4: undefined;
  SignupStep5: undefined;
  CityPicker: { onSelect: (city: string) => void };
  BarPicker: { province: string; onSelect: (bar: string) => void };
};

export type MainTabParamList = {
  Home: undefined;
  Feed: undefined;
  Members: undefined;
  Dues: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<MainTabParamList>;
  Article: { id: string };
  MemberProfile: { id: string };
};
