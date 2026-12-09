// Tab bergaris bawah untuk navigasi di dalam satu layar.
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import T from './T';
import { colors, gutter, hairline, spacing } from '../theme';

export default function Tabs({ items, value, onChange, style }) {
  return (
    <View style={[styles.bar, style]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: gutter }}>
        {items.map((it) => {
          const on = it.key === value;
          return (
            <Pressable
              key={it.key}
              testID={it.testID}
              onPress={() => onChange(it.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              style={styles.tab}
              hitSlop={{ top: 4, bottom: 4 }}
            >
              <T variant="body" style={{ fontWeight: '600', color: on ? colors.ink : colors.ink3 }}>{it.label}</T>
              <View style={[styles.underline, on && { backgroundColor: colors.ink }]} />
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { borderBottomWidth: hairline, borderBottomColor: colors.line },
  // Tinggi tab 12 + 22 + 12 + 2 = 48 px (target sentuh). marginBottom -1: garis bawah aktif menimpa garis rambut.
  tab: { marginRight: spacing.lg, paddingTop: spacing.sm },
  underline: { height: 2, marginTop: spacing.sm, backgroundColor: 'transparent', marginBottom: -hairline },
});
