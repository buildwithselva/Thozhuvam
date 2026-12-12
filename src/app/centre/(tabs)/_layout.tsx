import { Tabs } from 'expo-router/js-tabs';

import { useT } from '@/i18n';
import { C } from '@/theme';
import { TabBar } from '@/ui/tabbar';

export default function CentreTabs() {
  const { t } = useT();
  const items = {
    index: { label: t('entry'), icon: 'plus-circle-outline', iconOn: 'plus-circle' },
    shift: { label: t('shift'), icon: 'clipboard-text-clock-outline', iconOn: 'clipboard-text-clock' },
    farmers: { label: t('farmers'), icon: 'account-group-outline', iconOn: 'account-group' },
    more: { label: t('more'), icon: 'dots-grid', iconOn: 'dots-grid' },
  } as const;
  return (
    <Tabs
      screenOptions={{ headerShown: false, animation: 'shift', sceneStyle: { backgroundColor: C.bg } }}
      tabBar={(p) => <TabBar {...p} items={items} />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="shift" />
      <Tabs.Screen name="farmers" />
      <Tabs.Screen name="more" />
    </Tabs>
  );
}
