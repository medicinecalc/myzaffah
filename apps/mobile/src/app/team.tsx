import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ToolPage } from '../components/ToolPage';
import { Button, Card, Chip, Field, Row, T, Tag } from '../components/ui';
import { t } from '../lib/i18n';
import { useStore, type TeamMember } from '../state/AppStore';
import { colors, fonts } from '../theme';

/**
 * The planning is shared: the couple invites family to edit or only view.
 * Whoever created the wedding decides each person's permission.
 */
export default function Team() {
  const store = useStore();
  const { team, session } = store;
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [relation, setRelation] = useState('');
  const [role, setRole] = useState<TeamMember['role']>('edit');
  const me = session?.kind === 'couple' ? session.name || t('أنتم') : '';

  return (
    <ToolPage title={t('فريق التخطيط')} subtitle={t('شاركوا التخطيط مع العائلة')}>
      <Card style={{ gap: 0, paddingVertical: 4 }}>
        <Row gap={10} style={styles.row}>
          <View style={[styles.avatar, { backgroundColor: colors.gold }]}>
            <T color="#fff" style={{ fontFamily: fonts.bold }}>
              {me.slice(0, 1)}
            </T>
          </View>
          <View style={{ flex: 1 }}>
            <T variant="label" weight="semibold">
              {me}
            </T>
            <T variant="caption" color={colors.textMuted}>
              {t('منشئ الحساب')}
            </T>
          </View>
          <Tag label={t('كل الصلاحيات')} tone="gold" />
        </Row>
        {team.map((m) => (
          <View key={m.id} style={[styles.row, { borderTopWidth: 1, borderTopColor: colors.border, gap: 8 }]}>
            <Row gap={10}>
              <View style={styles.avatar}>
                <T color="#fff" style={{ fontFamily: fonts.bold }}>
                  {m.name.slice(0, 1)}
                </T>
              </View>
              <View style={{ flex: 1 }}>
                <T variant="label" weight="semibold">
                  {m.name}
                </T>
                <T variant="caption" color={colors.textMuted}>
                  {m.relation} · {m.contact}
                </T>
              </View>
              <Tag label={m.status === 'joined' ? t('انضم') : t('دُعي')} tone={m.status === 'joined' ? 'green' : 'grey'} />
            </Row>
            <Row gap={6}>
              <Chip label={t('تعديل')} icon="create-outline" selected={m.role === 'edit'} onPress={() => store.setTeamRole(m.id, 'edit')} />
              <Chip label={t('مشاهدة فقط')} icon="eye-outline" selected={m.role === 'view'} onPress={() => store.setTeamRole(m.id, 'view')} />
              <View style={{ flex: 1 }} />
              <Button title={t('إزالة')} kind="ghost" small onPress={() => store.removeFromTeam(m.id)} />
            </Row>
          </View>
        ))}
      </Card>

      <Card style={{ gap: 10 }}>
        <T variant="heading">{t('دعوة شخص')}</T>
        <Field label={t('الاسم')} value={name} onChangeText={setName} />
        <Field label={t('صلة القرابة')} value={relation} onChangeText={setRelation} placeholder={t('مثال: أخت العروس')} />
        <Field label={t('الجوال أو البريد الإلكتروني')} value={contact} onChangeText={setContact} autoCapitalize="none" />
        <Row gap={6}>
          <Chip label={t('تعديل')} icon="create-outline" selected={role === 'edit'} onPress={() => setRole('edit')} />
          <Chip label={t('مشاهدة فقط')} icon="eye-outline" selected={role === 'view'} onPress={() => setRole('view')} />
        </Row>
        <T variant="caption" color={colors.textMuted}>
          {role === 'edit' ? t('يستطيع تعديل المهام والضيوف والبرنامج، لكن لا يحجز ولا يحذف الحساب.') : t('يرى كل شيء دون تعديل.')}
        </T>
        <Button
          title={t('إرسال الدعوة')}
          icon="send"
          disabled={!name.trim() || contact.trim().length < 6}
          onPress={() => {
            store.inviteToTeam({ name: name.trim(), contact: contact.trim(), relation: relation.trim() || t('من العائلة'), role });
            setName('');
            setContact('');
            setRelation('');
          }}
        />
      </Card>
    </ToolPage>
  );
}

const styles = StyleSheet.create({
  row: { paddingVertical: 12 },
  avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.royal, alignItems: 'center', justifyContent: 'center' },
});
