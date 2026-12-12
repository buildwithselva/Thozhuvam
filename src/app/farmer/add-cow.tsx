import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';

import { uid, useStore } from '@/data/store';
import type { CowStatus } from '@/data/types';
import { useT } from '@/i18n';
import { C } from '@/theme';
import { Btn, haptic, PressScale, Row, Segment, Txt } from '@/ui/core';
import { CowAvatar } from '@/ui/cow';
import { Chip, Field, FieldGroup } from '@/ui/field';
import { Screen } from '@/ui/screen';

const BREEDS = ['HF cross', 'Jersey', 'Red Sindhi', 'Kangayam cross', 'Gir', 'Sahiwal'];
const AGES = [2, 3, 4, 5, 6, 8, 10];
const CALVED_MONTHS = [1, 2, 3, 6, 9, 12];
const COATS = [0, 1, 2, 3];

export default function AddCow() {
  const { s, dispatch } = useStore();
  const { t, lang } = useT();
  const myCount = s.cows.filter((c) => c.farmerId === s.session.farmerId).length;
  const [name, setName] = useState('');
  const [nameTa, setNameTa] = useState('');
  const [breed, setBreed] = useState<string | null>(null);
  const [otherBreed, setOtherBreed] = useState('');
  const [coat, setCoat] = useState(myCount % COATS.length);
  const [status, setStatus] = useState<CowStatus>('milking');
  const [age, setAge] = useState(4);
  const [calved, setCalved] = useState(3);
  const [tried, setTried] = useState(false);

  const finalBreed = breed === 'other' ? otherBreed.trim() : breed;
  const errors = { name: name.trim() ? null : t('needName'), breed: finalBreed ? null : t('needBreed') };

  const save = () => {
    setTried(true);
    if (errors.name || errors.breed) {
      haptic('warning');
      return;
    }
    const id = 'cw' + uid();
    dispatch({ type: 'addCow', id, name: name.trim(), nameTa: nameTa.trim(), breed: finalBreed!, coat, ageYears: age, calvedDaysAgo: Math.round(calved * 30.4), status });
    haptic('success');
    router.replace(`/farmer/cow/${id}`);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen title={t('newCow')} footer={<Btn label={t('save')} icon="check" big onPress={save} />}>
        <FieldGroup label={t('look')}>
          <Row gap={12} style={{ justifyContent: 'space-between' }}>
            {COATS.map((c) => (
              <PressScale key={c} onPress={() => setCoat(c)} style={{ opacity: coat === c ? 1 : 0.5 }} accessibilityLabel={`${t('look')} ${c + 1}`}>
                <CowAvatar coat={c} size={68} ring={coat === c ? C.gold : undefined} />
              </PressScale>
            ))}
          </Row>
        </FieldGroup>

        <Field label={t('cowName')} value={name} onChangeText={setName} placeholder="Lakshmi" autoCapitalize="words" error={tried ? errors.name : null} />
        <Field label={`${t('nameTaLabel')} (${t('optional')})`} value={nameTa} onChangeText={setNameTa} placeholder="லட்சுமி" />

        <FieldGroup label={t('breed')} error={tried ? errors.breed : null}>
          <Row gap={8} style={{ flexWrap: 'wrap' }}>
            {BREEDS.map((b) => (
              <Chip key={b} label={b} on={breed === b} onPress={() => setBreed(b)} />
            ))}
            <Chip label={t('otherBreed')} on={breed === 'other'} onPress={() => setBreed('other')} icon="pencil" />
          </Row>
          {breed === 'other' && <Field label="" value={otherBreed} onChangeText={setOtherBreed} placeholder={t('typeBreed')} autoFocus />}
        </FieldGroup>

        <FieldGroup label={t('status')}>
          <Segment
            options={[
              { value: 'milking', label: t('milking') },
              { value: 'pregnant', label: t('pregnant') },
              { value: 'dry', label: t('dry') },
            ]}
            value={status}
            onChange={setStatus}
          />
        </FieldGroup>

        <FieldGroup label={t('ageYears')}>
          <Row gap={8} style={{ flexWrap: 'wrap' }}>
            {AGES.map((a) => (
              <Chip key={a} label={t('yearsN', { n: a })} on={age === a} onPress={() => setAge(a)} tone="gold" />
            ))}
          </Row>
        </FieldGroup>

        <FieldGroup label={t('lastCalved')}>
          <Row gap={8} style={{ flexWrap: 'wrap' }}>
            {CALVED_MONTHS.map((m) => (
              <Chip key={m} label={m === 1 ? t('monthAgo') : t('monthsAgo', { n: m })} on={calved === m} onPress={() => setCalved(m)} tone="gold" />
            ))}
          </Row>
        </FieldGroup>

        {status === 'milking' && myCount > 0 && (
          <Txt v="small" color={C.soft}>
            {lang === 'ta'
              ? 'உங்கள் தினசரி பாலில் ஒரு பங்கு இந்த மாட்டுக்குக் கணக்கிடப்படும்.'
              : 'Part of your daily milk will be counted for this cow when working out profit per cow.'}
          </Txt>
        )}
        <View style={{ height: 20 }} />
      </Screen>
    </KeyboardAvoidingView>
  );
}
