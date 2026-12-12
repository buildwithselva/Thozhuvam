import { Tabs } from 'expo-router/js-tabs';

import { useT } from '@/i18n';
import { C } from '@/theme';
import { TabBar } from '@/ui/tabbar';

export default function FarmerTabs() {
  const { t } = useT();
  const items = {
    index: { label: t('home'), icon: 'home-variant-outline', iconOn: 'home-variant' },
    cows: { label: t('cows'), icon: 'cow', iconOn: 'cow' },
    money: { label: t('money'), icon: 'wallet-outline', iconOn: 'wallet' },
    more: { label: t('more'), icon: 'dots-grid', iconOn: 'dots-grid' },
  } as const;
  return (
    <Tabs
      screenOptions={{ headerShown: false, animation: 'shift', sceneStyle: { backgroundColor: C.bg } }}
      tabBar={(p) => <TabBar {...p} items={items} />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="cows" />
      <Tabs.Screen name="money" />
      <Tabs.Screen name="more" />
    </Tabs>
  );
}
