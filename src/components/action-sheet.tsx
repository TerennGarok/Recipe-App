import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, T, type IconName } from '@/components/ui';
import { Radius, Spacing, useTheme } from '@/constants/theme';

export type ActionOption = { label: string; onPress: () => void; destructive?: boolean; icon?: IconName };
export type ActionMenu = { title: string; options: ActionOption[] };

/**
 * Bottom menu with any number of options. (Android's system alert shows at most three buttons
 * and silently drops the rest, which hid "Delete recipe".)
 */
export function ActionSheet({ menu, onClose }: { menu: ActionMenu | null; onClose: () => void }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={!!menu} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close menu" />
      <View style={[styles.sheet, { backgroundColor: t.card, paddingBottom: insets.bottom + Spacing.md }]}>
        <View style={[styles.grabber, { backgroundColor: t.border }]} />
        {menu?.title ? (
          <T kind="small" numberOfLines={2} style={{ textAlign: 'center', paddingBottom: Spacing.sm }}>
            {menu.title}
          </T>
        ) : null}
        <ScrollView style={{ maxHeight: 420 }}>
          {menu?.options.map((o) => (
            <Pressable
              key={o.label}
              accessibilityRole="button"
              onPress={() => {
                onClose();
                // Let this sheet finish closing before the action opens another screen or dialog.
                setTimeout(o.onPress, 250);
              }}
              style={({ pressed }) => [styles.row, { borderColor: t.border, backgroundColor: pressed ? t.chip : 'transparent' }]}>
              {o.icon ? <Icon name={o.icon} size={20} color={o.destructive ? t.danger : t.primary} /> : null}
              <T style={{ color: o.destructive ? t.danger : t.text, fontWeight: o.destructive ? '600' : '400' }}>{o.label}</T>
            </Pressable>
          ))}
        </ScrollView>
        <Pressable onPress={onClose} accessibilityRole="button" style={({ pressed }) => [styles.cancel, { backgroundColor: pressed ? t.border : t.chip }]}>
          <T style={{ fontWeight: '600' }}>Cancel</T>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)' },
  sheet: { borderTopLeftRadius: Radius.lg, borderTopRightRadius: Radius.lg, paddingHorizontal: Spacing.lg, paddingTop: Spacing.sm, gap: Spacing.xs },
  grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, marginBottom: Spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth },
  cancel: { alignItems: 'center', paddingVertical: 14, borderRadius: Radius.md, marginTop: Spacing.sm },
});
