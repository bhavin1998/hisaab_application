import React, {useState, useCallback, useMemo} from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {api} from '../api';
import {colors, money} from '../theme';
import {Avatar, StatTile, Chip} from '../components/ui';

const PAGE_SIZE = 10;
const FILTERS = ['All', 'Pending', 'Cleared'];

export default function TransactionListScreen({navigation}) {
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [page, setPage] = useState(1);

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

  // filter + search (memoised)
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter(t => {
      const cleared = t.remaining <= 0;
      if (filter === 'Pending' && cleared) return false;
      if (filter === 'Cleared' && !cleared) return false;
      if (q && !t.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, search, filter]);

  // client-side pagination
  const visible = useMemo(
    () => filtered.slice(0, page * PAGE_SIZE),
    [filtered, page],
  );
  const hasMore = visible.length < filtered.length;

  // reset to page 1 whenever filter/search changes
  const onFilter = f => {
    setFilter(f);
    setPage(1);
  };
  const onSearch = s => {
    setSearch(s);
    setPage(1);
  };

  const totalOut = items.reduce((s, t) => s + t.out_amount, 0);
  const totalDue = items.reduce((s, t) => s + Math.max(t.remaining, 0), 0);

  function renderItem({item}) {
    const cleared = item.remaining <= 0;
    const pct =
      item.out_amount > 0
        ? Math.min(
            100,
            ((item.out_amount - Math.max(item.remaining, 0)) / item.out_amount) *
              100,
          )
        : 0;
    return (
      <TouchableOpacity
        activeOpacity={0.8}
        style={styles.card}
        onPress={() => navigation.navigate('Detail', {transaction: item})}>
        <View style={styles.cardRow}>
          <Avatar name={item.name} />
          <View style={{flex: 1, marginLeft: 12}}>
            <View style={styles.cardTop}>
              <Text style={styles.name} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={styles.date}>{item.out_date}</Text>
            </View>
            {item.out_remark ? (
              <Text style={styles.remark} numberOfLines={1}>
                {item.out_remark}
              </Text>
            ) : null}
          </View>
        </View>

        {/* progress bar of how much returned */}
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              {width: `${pct}%`, backgroundColor: cleared ? colors.green : colors.primary},
            ]}
          />
        </View>

        <View style={styles.cardBottom}>
          <Text style={styles.sent}>Sent {money(item.out_amount)}</Text>
          <View
            style={[
              styles.badge,
              {backgroundColor: cleared ? colors.greenDim : colors.redDim},
            ]}>
            <Text
              style={[styles.badgeText, {color: cleared ? colors.green : colors.red}]}>
              {cleared ? 'Cleared' : `Due ${money(item.remaining)}`}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={[styles.container, {paddingTop: insets.top}]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hisaab</Text>
          <Text style={styles.h1}>Transactions</Text>
        </View>
        <View style={styles.countPill}>
          <Text style={styles.countText}>{items.length}</Text>
        </View>
      </View>

      {/* stat tiles */}
      <View style={styles.tiles}>
        <StatTile label="Total out" value={money(totalOut)} />
        <View style={{width: 12}} />
        <StatTile
          label="Total due"
          value={money(totalDue)}
          color={totalDue > 0 ? colors.red : colors.green}
          accent={totalDue > 0 ? colors.red : colors.green}
        />
      </View>

      {/* search */}
      <View style={styles.searchWrap}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name"
          placeholderTextColor={colors.muted}
          value={search}
          onChangeText={onSearch}
          autoCapitalize="none"
        />
        {search ? (
          <TouchableOpacity onPress={() => onSearch('')}>
            <Text style={styles.clear}>✕</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* filter chips */}
      <View style={styles.chips}>
        {FILTERS.map(f => (
          <Chip key={f} label={f} active={filter === f} onPress={() => onFilter(f)} />
        ))}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {loading ? (
        <ActivityIndicator style={{marginTop: 40}} color={colors.primary} />
      ) : (
        <FlatList
          data={visible}
          keyExtractor={t => String(t.id)}
          renderItem={renderItem}
          contentContainerStyle={{
            padding: 16,
            paddingBottom: insets.bottom + 90,
          }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                setPage(1);
                load();
              }}
              tintColor={colors.primary}
            />
          }
          ListEmptyComponent={
            <Text style={styles.empty}>
              {search || filter !== 'All'
                ? 'No matches.'
                : 'No transactions yet. Add one.'}
            </Text>
          }
          ListFooterComponent={
            hasMore ? (
              <TouchableOpacity
                style={styles.loadMore}
                onPress={() => setPage(p => p + 1)}>
                <Text style={styles.loadMoreText}>
                  Load more ({filtered.length - visible.length} left)
                </Text>
              </TouchableOpacity>
            ) : null
          }
        />
      )}

      <TouchableOpacity
        style={[styles.fab, {bottom: insets.bottom + 20}]}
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
    paddingTop: 10,
    paddingBottom: 6,
  },
  greeting: {color: colors.muted, fontSize: 13, fontWeight: '600'},
  h1: {fontSize: 28, fontWeight: '800', color: colors.text},
  countPill: {
    backgroundColor: colors.card,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  countText: {color: colors.text, fontWeight: '800', fontSize: 16},
  tiles: {flexDirection: 'row', paddingHorizontal: 16, marginTop: 10},
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    marginHorizontal: 16,
    marginTop: 14,
    paddingHorizontal: 12,
  },
  searchIcon: {fontSize: 14, marginRight: 6},
  searchInput: {flex: 1, color: colors.text, paddingVertical: 11, fontSize: 15},
  clear: {color: colors.muted, fontSize: 15, paddingHorizontal: 4},
  chips: {flexDirection: 'row', paddingHorizontal: 16, marginTop: 12},
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardRow: {flexDirection: 'row', alignItems: 'center'},
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {fontSize: 17, fontWeight: '700', color: colors.text, flex: 1},
  date: {color: colors.muted, fontSize: 12, marginLeft: 8},
  remark: {color: colors.muted, marginTop: 3, fontSize: 13},
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.inputBg,
    marginTop: 14,
    overflow: 'hidden',
  },
  progressFill: {height: 6, borderRadius: 3},
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  sent: {color: colors.text, fontWeight: '600'},
  badge: {borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5},
  badgeText: {fontWeight: '800', fontSize: 13},
  error: {color: colors.red, textAlign: 'center', marginVertical: 8},
  empty: {color: colors.muted, textAlign: 'center', marginTop: 40},
  loadMore: {
    backgroundColor: colors.card,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 4,
  },
  loadMoreText: {color: colors.primary, fontWeight: '700'},
  fab: {
    position: 'absolute',
    right: 20,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: colors.primary,
    shadowOpacity: 0.5,
    shadowRadius: 10,
    shadowOffset: {width: 0, height: 4},
  },
  fabText: {color: '#fff', fontSize: 30, lineHeight: 34},
});
