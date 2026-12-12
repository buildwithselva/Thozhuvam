import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { nextFarmerCode, useStore } from '@/data/store';
import { useT } from '@/i18n';
import { C } from '@/theme';
import { Btn, Card, haptic, IconBubble, Row, Txt } from '@/ui/core';
import { Chip, Field, FieldGroup } from '@/ui/field';
import { Screen } from '@/ui/screen';

const SAMPLE_PIN = '1234';

export default function AddFarmer() {
  const { s, dispatch } = useStore();
  const { t } = useT();
  const [name, setName] = useState('');
  const [nameTa, setNameTa] = useState('');
  const [village, setVillage] = useState('');
  const [phone, setPhone] = useState('');
  const [tried, setTried] = useState(false);
  const [added, setAdded] = useState<{ id: string; code: string; name: string } | null>(null);

  const villages = useMemo(() => [...new Set(s.farmers.map((f) => f.village))].sort(), [s.farmers]);
  const errors = {
    name: name.trim() ? null : t('needName'),
    village: village.trim() ? null : t('needVillage'),
    phone: /^\d{10}$/.test(phone) ? null : t('needPhone'),
  };
  const valid = !errors.name && !errors.village && !errors.phone;

  const save = () => {
    setTried(true);
    if (!valid) {
      haptic('warning');
      return;
    }
    const code = nextFarmerCode(s.farmers);
    dispatch({ type: 'addFarmer', code, name: name.trim(), nameTa: nameTa.trim(), village: village.trim(), phone });
    haptic('success');
    setAdded({ id: 'f' + code, code, name: name.trim() });
  };

  const reset = () => {
    setName('');
    setNameTa('');
    setVillage('');
    setPhone('');
    setTried(false);
    setAdded(null);
  };

  if (added) {
    return (
      <Screen title={t('farmerAdded')}>
        <Animated.View entering={ZoomIn.springify().damping(16)}>
          <Card tone="green" style={{ alignItems: 'center', gap: 6, paddingVertical: 28 }}>
            <IconBubble name="check" bg={C.gold} color={C.greenDeep} size={60} />
            <Txt v="h2" color={C.white} style={{ marginTop: 8 }}>
              {added.name}
            </Txt>
            <Txt v="label" color="#B9DCC8">
              {t('farmerCode')}
            </Txt>
            <Txt v="numXl" color={C.white}>
              {added.code}
            </Txt>
            <Txt v="small" color="#D3EADC" style={{ textAlign: 'center' }}>
              {t('shareCode')}
            </Txt>
            <Txt v="small" color="#D3EADC">
              {t('samplePin', { pin: SAMPLE_PIN })}
            </Txt>
          </Card>
        </Animated.View>
        <Btn label={t('openFarmer')} icon="account" big onPress={() => router.replace(`/centre/farmer/${added.id}`)} />
        <Btn label={t('addAnother')} icon="account-plus" kind="ghost" onPress={reset} />
      </Screen>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen title={t('newFarmer')} subtitle={`${t('farmerCode')} ${nextFarmerCode(s.farmers)}`} footer={<Btn label={t('save')} icon="check" big onPress={save} />}>
        <Field label={t('nameEn')} value={name} onChangeText={setName} placeholder="Murugan K" autoCapitalize="words" error={tried ? errors.name : null} />
        <Field label={`${t('nameTaLabel')} (${t('optional')})`} value={nameTa} onChangeText={setNameTa} placeholder="முருகன் க" />
        <FieldGroup label={t('village')} error={tried ? errors.village : null}>
          <Row gap={8} style={{ flexWrap: 'wrap' }}>
            {villages.map((v) => (
              <Chip key={v} label={v} on={village === v} onPress={() => setVillage(v)} icon="map-marker" />
            ))}
          </Row>
          <Field label="" value={village} onChangeText={setVillage} placeholder={t('village')} autoCapitalize="words" />
        </FieldGroup>
        <Field
          label={t('phone')}
          value={phone}
          onChangeText={(v) => setPhone(v.replace(/\D/g, '').slice(0, 10))}
          keyboardType="phone-pad"
          placeholder="98xxxxxxxx"
          hint={t('phoneHint')}
          error={tried ? errors.phone : null}
        />
        <View style={{ height: 20 }} />
      </Screen>
    </KeyboardAvoidingView>
  );
}
