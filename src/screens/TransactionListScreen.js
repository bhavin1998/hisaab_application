import React, {useState, useCallback} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {api} from '../api';
import {clearUser} from '../auth';
import {colors, money} from '../theme';

export default function TransactionListScreen({navigation, onLogout}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const {transactions} = await api.listTransactions();
      setItems(transactions);
    } catch (e) {
      setError(e.message);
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
  const totalRemaining = items.reduce((s, t) => s + t.remaining, 0);

  function renderItem({item}) {
    const cleared = item.remaining <= 0;
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('Detail', {transaction: item})}>
        <View style={styles.cardTop}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.date}>{item.out_date}</Text>
        </View>
        {item.out_remark ? (
          <Text style={styles.remark} numberOfLines={2}>
            {item.out_remark}
          </Text>
        ) : null}
        <View style={styles.cardBottom}>
          <Text style={styles.sent}>Sent {money(item.out_amount)}</Text>
          <Text style={[styles.remaining, {color: cleared ? colors.green : colors.red}]}>
            {cleared ? 'Cleared' : `Due ${money(item.remaining)}`}
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.h1}>Transactions</Text>
          <Text style={styles.summary}>
            Out {money(totalOut)} · Due {money(totalRemaining)}
          </Text>
        </View>
        <TouchableOpacity onPress={onLogout}>
          <Text style={styles.logout}>Logout</Text>
        </TouchableOpacity>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {loading ? (
        <ActivityIndicator style={{marginTop: 40}} color={colors.primary} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={t => String(t.id)}
          renderItem={renderItem}
          contentContainerStyle={{padding: 16, paddingBottom: 100}}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                load();
              }}
              tintColor={colors.primary}
            />
          }
          ListEmptyComponent={
            <Text style={styles.empty}>No transactions yet. Add one.</Text>
          }
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddTransaction')}>
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: colors.bg},
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  h1: {fontSize: 26, fontWeight: '800', color: colors.text},
  summary: {color: colors.muted, marginTop: 2},
  logout: {color: colors.primary, fontWeight: '600'},
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTop: {flexDirection: 'row', justifyContent: 'space-between'},
  name: {fontSize: 17, fontWeight: '700', color: colors.text},
  date: {color: colors.muted, fontSize: 13},
  remark: {color: colors.muted, marginTop: 6, fontSize: 13},
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  sent: {color: colors.text, fontWeight: '600'},
  remaining: {fontWeight: '700'},
  error: {color: colors.red, textAlign: 'center', marginVertical: 8},
  empty: {color: colors.muted, textAlign: 'center', marginTop: 40},
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  fabText: {color: '#fff', fontSize: 30, lineHeight: 34},
});
