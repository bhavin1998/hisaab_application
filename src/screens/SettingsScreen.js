import React, {useEffect, useState} from 'react';
import {View, Text, TouchableOpacity, StyleSheet, Alert} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {getUser} from '../auth';
import {API_BASE} from '../config';
import {colors} from '../theme';
import {Avatar} from '../components/ui';

export default function SettingsScreen({onLogout}) {
  const insets = useSafeAreaInsets();
  const [user, setUser] = useState(null);

  useEffect(() => {
    getUser().then(setUser);
  }, []);

  function confirmLogout() {
    Alert.alert('Logout', 'Sign out of Hisaab?', [
      {text: 'Cancel', style: 'cancel'},
      {text: 'Logout', style: 'destructive', onPress: onLogout},
    ]);
  }

  return (
    <View style={[styles.container, {paddingTop: insets.top + 8}]}>
      <Text style={styles.h1}>Settings</Text>

      <View style={styles.profile}>
        <Avatar name={user?.username || '?'} size={64} />
        <View style={{marginLeft: 14}}>
          <Text style={styles.username}>{user?.username || '—'}</Text>
          <Text style={styles.role}>Signed in</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Row label="API server" value={API_BASE.replace(/^https?:\/\//, '')} />
        <Divider />
        <Row label="App version" value="1.0.0" />
      </View>

      <TouchableOpacity style={styles.logout} onPress={confirmLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      <Text style={[styles.footer, {marginBottom: insets.bottom + 16}]}>
        Hisaab · cash ledger
      </Text>
    </View>
  );
}

function Row({label, value}) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: colors.bg, paddingHorizontal: 16},
  h1: {fontSize: 28, fontWeight: '800', color: colors.text, marginBottom: 16},
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  username: {color: colors.text, fontSize: 20, fontWeight: '800'},
  role: {color: colors.muted, marginTop: 2},
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 16,
  },
  rowLabel: {color: colors.muted, fontSize: 14},
  rowValue: {color: colors.text, fontWeight: '600', fontSize: 14, maxWidth: '60%'},
  divider: {height: 1, backgroundColor: colors.border, marginHorizontal: 14},
  logout: {
    marginTop: 24,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.red,
  },
  logoutText: {color: colors.red, fontWeight: '800', fontSize: 16},
  footer: {
    color: colors.muted,
    textAlign: 'center',
    marginTop: 'auto',
    fontSize: 12,
  },
});
