import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import {colors, avatarColor, initials} from '../theme';

export function Avatar({name, size = 46}) {
  return (
    <View
      style={[
        styles.avatar,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: avatarColor(name),
        },
      ]}>
      <Text style={[styles.avatarText, {fontSize: size * 0.38}]}>
        {initials(name)}
      </Text>
    </View>
  );
}

export function StatTile({label, value, color = colors.text, accent}) {
  return (
    <View style={[styles.tile, accent && {borderColor: accent}]}>
      <Text style={styles.tileLabel}>{label}</Text>
      <Text style={[styles.tileValue, {color}]} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

export function Chip({label, active, onPress}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  avatar: {alignItems: 'center', justifyContent: 'center'},
  avatarText: {color: '#fff', fontWeight: '800'},
  tile: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tileLabel: {color: colors.muted, fontSize: 12, marginBottom: 6},
  tileValue: {fontSize: 18, fontWeight: '800'},
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    marginRight: 8,
  },
  chipActive: {backgroundColor: colors.primary, borderColor: colors.primary},
  chipText: {color: colors.muted, fontWeight: '700', fontSize: 13},
  chipTextActive: {color: '#fff'},
});
