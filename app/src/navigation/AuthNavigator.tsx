import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthStackParamList } from './types';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { Step1Account } from '../screens/signup/Step1Account';
import { Step2Personal } from '../screens/signup/Step2Personal';
import { Step3Professional } from '../screens/signup/Step3Professional';
import { Step4Specialties } from '../screens/signup/Step4Specialties';
import { Step5Summary } from '../screens/signup/Step5Summary';
import { CityPicker } from '../screens/signup/CityPicker';
import { BarPicker } from '../screens/signup/BarPicker';
import { SignupProvider } from '../context/SignupContext';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export function AuthNavigator() {
  return (
    <SignupProvider>
      <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#EEEFF2' } }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="SignupStep1" component={Step1Account} />
        <Stack.Screen name="SignupStep2" component={Step2Personal} />
        <Stack.Screen name="SignupStep3" component={Step3Professional} />
        <Stack.Screen name="SignupStep4" component={Step4Specialties} />
        <Stack.Screen name="SignupStep5" component={Step5Summary} />
        <Stack.Screen name="CityPicker" component={CityPicker} options={{ presentation: 'modal' }} />
        <Stack.Screen name="BarPicker" component={BarPicker} options={{ presentation: 'modal' }} />
      </Stack.Navigator>
    </SignupProvider>
  );
}
