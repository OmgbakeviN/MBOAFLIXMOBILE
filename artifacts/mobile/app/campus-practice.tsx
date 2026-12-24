import React from 'react';
import { useRouter } from 'expo-router';
import PracticeScreen from '@/features/campus/CampusScreen';

export default function CampusPractice() {
  const router = useRouter();
  return (
    <PracticeScreen exitPractice={() => (router.canGoBack() ? router.back() : router.replace('/campus'))} />
  );
}
