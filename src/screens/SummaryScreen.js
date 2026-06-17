import React, {useState, useCallback} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {api} from '../api';
import {colors, money} from '../theme';
import {StatTile} from '../components/ui';

export default function SummaryScreen() {
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const {transactions} = await api.listTransactions();
      setItems(transactions);
    } catch (e) {
      // silent; list screen surfaces errors
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const totalOut = items.reduce((s, t) => s + t.out_amount, 0);
  const totalReturned = items.reduce(
    (s, t) => s + (t.returned ?? t.out_amount - t.remaining),
    0,
  );
  const totalDue = items.reduce((s, t) => s + Math.max(t.remaining, 0), 0);
  const cleared = items.filter(t => t.remaining <= 0).length;
  const pending = items.length - cleared;
  const recoveredPct = totalOut > 0 ? (totalReturned / totalOut) * 100 : 0;

  if (loading) {
    return (
      <View style={[styles.container, styles.center, {paddingTop: insets.top}]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, {paddingTop: insets.top}]}
      contentContainerStyle={{padding: 16, paddingBottom: insets.bottom + 90}}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            load();
          }}
          tintColor={colors.primary}
        />
      }>
      <Text style={styles.h1}>Summary</Text>

      {/* hero card: recovery progress */}
      <View style={styles.hero}>
        <Text style={styles.heroLabel}>Recovered</Text>
        <Text style={styles.heroValue}>{money(totalReturned)}</Text>
        <Text style={styles.heroSub}>of {money(totalOut)} sent out</Text>
        <View style={styles.track}>
          <View style={[styles.fill, {width: `${Math.min(100, recoveredPct)}%`}]} />
        </View>
        <Text style={styles.heroPct}>{recoveredPct.toFixed(0)}% recovered</Text>
      </View>

      <View style={styles.row}>
        <StatTile
          label="Total due"
          value={money(totalDue)}
          color={totalDue > 0 ? colors.red : colors.green}
          accent={totalDue > 0 ? colors.red : colors.green}
        />
        <View style={{width: 12}} />
        <StatTile label="Total out" value={money(totalOut)} />
      </View>

      <View style={[styles.row, {marginTop: 12}]}>
        <StatTile
          label="Pending"
          value={String(pending)}
          color={colors.amber}
          accent={colors.amber}
        />
        <View style={{width: 12}} />
        <StatTile
          label="Cleared"
          value={String(cleared)}
          color={colors.green}
          accent={colors.green}
        />
      </View>

      <View style={[styles.row, {marginTop: 12}]}>
        <StatTile label="People" value={String(items.length)} />
        <View style={{width: 12}} />
        <StatTile label="Returned" value={money(totalReturned)} color={colors.accent} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: colors.bg},
  center: {alignItems: 'center', justifyContent: 'center'},
  h1: {fontSize: 28, fontWeight: '800', color: colors.text, marginBottom: 16},
  hero: {
    backgroundColor: colors.primary,
    borderRadius: 20,
    padding: 22,
    marginBottom: 16,
    elevation: 6,
    shadowColor: colors.primary,
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: {width: 0, height: 6},
  },
  heroLabel: {color: '#e0e7ff', fontWeight: '600', fontSize: 13},
  heroValue: {color: '#fff', fontWeight: '800', fontSize: 34, marginTop: 4},
  heroSub: {color: '#c7d2fe', marginTop: 2, fontSize: 13},
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.25)',
    marginTop: 16,
    overflow: 'hidden',
  },
  fill: {height: 8, borderRadius: 4, backgroundColor: '#fff'},
  heroPct: {color: '#fff', fontWeight: '700', marginTop: 8, fontSize: 12},
  row: {flexDirection: 'row'},
});
