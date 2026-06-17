import React, {useState, useCallback, useLayoutEffect} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {api} from '../api';
import {colors, money} from '../theme';
import {useToast} from '../components/Toast';

function today() {
  return new Date().toISOString().slice(0, 10);
}

export default function TransactionDetailScreen({route, navigation}) {
  const {transaction} = route.params;
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [remaining, setRemaining] = useState(transaction.remaining);

  // add/edit-return form
  const [editingId, setEditingId] = useState(null); // null = add mode
  const [date, setDate] = useState(today());
  const [amount, setAmount] = useState('');
  const [remark, setRemark] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Header "Edit" goes to the transaction edit form.
  useLayoutEffect(() => {
    navigation.setOptions({
      title: transaction.name,
      headerRight: () => (
        <TouchableOpacity onPress={() => navigation.navigate('AddTransaction', {transaction})}>
          <Text style={styles.headerBtn}>Edit</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation, transaction]);

  const load = useCallback(async () => {
    try {
      const {returns: r} = await api.listReturns(transaction.id);
      setReturns(r);
      const totalReturned = r.reduce((s, x) => s + x.return_amount, 0);
      setRemaining(transaction.out_amount - totalReturned);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [transaction.id, transaction.out_amount]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  function resetForm() {
    setEditingId(null);
    setDate(today());
    setAmount('');
    setRemark('');
    setError('');
  }

  function startEdit(item) {
    setEditingId(item.id);
    setDate(item.return_date);
    setAmount(String(item.return_amount));
    setRemark(item.return_remark ?? '');
    setError('');
  }

  async function submitReturn() {
    setError('');
    if (!date.trim() || !amount) {
      setError('Date and amount required');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setError('Date must be YYYY-MM-DD');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        return_date: date,
        return_amount: parseFloat(amount),
        return_remark: remark.trim() || null,
      };
      let res;
      if (editingId) {
        res = await api.updateReturn({id: editingId, ...payload});
      } else {
        res = await api.addReturn({transaction_id: transaction.id, ...payload});
      }
      if (res.remaining != null) setRemaining(res.remaining);
      toast.show(editingId ? 'Return updated' : 'Return added');
      resetForm();
      load();
    } catch (e) {
      setError(e.message);
      toast.show(e.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  function confirmDeleteReturn(item) {
    Alert.alert('Delete return', `Delete return of ${money(item.return_amount)}?`, [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => doDeleteReturn(item),
      },
    ]);
  }

  async function doDeleteReturn(item) {
    setError('');
    try {
      const res = await api.deleteReturn(item.id);
      if (res.remaining != null) setRemaining(res.remaining);
      if (editingId === item.id) resetForm();
      toast.show('Return deleted');
      load();
    } catch (e) {
      setError(e.message);
      toast.show(e.message, 'error');
    }
  }

  const cleared = remaining <= 0;

  return (
    <View style={styles.container}>
      <FlatList
        data={returns}
        keyExtractor={r => String(r.id)}
        contentContainerStyle={{padding: 16, paddingBottom: insets.bottom + 40}}
        ListHeaderComponent={
          <View>
            <View style={styles.summaryCard}>
              <Text style={styles.name}>{transaction.name}</Text>
              <Text style={styles.dateText}>Sent on {transaction.out_date}</Text>
              {transaction.out_remark ? (
                <Text style={styles.remark}>{transaction.out_remark}</Text>
              ) : null}
              <View style={styles.row}>
                <Text style={styles.label}>Sent</Text>
                <Text style={styles.value}>{money(transaction.out_amount)}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Remaining</Text>
                <Text
                  style={[
                    styles.value,
                    {color: cleared ? colors.green : colors.red},
                  ]}>
                  {cleared ? 'Cleared' : money(remaining)}
                </Text>
              </View>
            </View>

            <View style={styles.sectionRow}>
              <Text style={styles.section}>
                {editingId ? 'Edit return' : 'Add return'}
              </Text>
              {editingId ? (
                <TouchableOpacity onPress={resetForm}>
                  <Text style={styles.cancelEdit}>Cancel</Text>
                </TouchableOpacity>
              ) : null}
            </View>
            <View style={styles.formRow}>
              <TextInput
                style={[styles.input, {flex: 1.2}]}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={colors.muted}
                value={date}
                onChangeText={setDate}
              />
              <TextInput
                style={[styles.input, {flex: 1, marginLeft: 8}]}
                placeholder="Amount"
                placeholderTextColor={colors.muted}
                keyboardType="numeric"
                value={amount}
                onChangeText={setAmount}
              />
            </View>
            <TextInput
              style={[styles.input, {marginTop: 8}]}
              placeholder="Remark (optional)"
              placeholderTextColor={colors.muted}
              value={remark}
              onChangeText={setRemark}
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <TouchableOpacity
              style={styles.button}
              onPress={submitReturn}
              disabled={saving}>
              {saving ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>
                  {editingId ? 'Save return' : 'Add return'}
                </Text>
              )}
            </TouchableOpacity>

            <Text style={styles.section}>Return history</Text>
            {loading ? (
              <ActivityIndicator color={colors.primary} style={{marginTop: 12}} />
            ) : null}
          </View>
        }
        renderItem={({item}) => (
          <TouchableOpacity
            style={[
              styles.returnCard,
              editingId === item.id && styles.returnCardActive,
            ]}
            onPress={() => startEdit(item)}>
            <View style={styles.row}>
              <Text style={styles.value}>{money(item.return_amount)}</Text>
              <Text style={styles.dateText}>{item.return_date}</Text>
            </View>
            {item.return_remark ? (
              <Text style={styles.remark}>{item.return_remark}</Text>
            ) : null}
            <View style={styles.returnActions}>
              <Text style={styles.editHint}>Tap to edit</Text>
              <TouchableOpacity onPress={() => confirmDeleteReturn(item)}>
                <Text style={styles.deleteLink}>Delete</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          !loading ? <Text style={styles.empty}>No returns yet.</Text> : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: colors.bg},
  headerBtn: {color: colors.primary, fontWeight: '700', fontSize: 15},
  summaryCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  name: {fontSize: 22, fontWeight: '800', color: colors.text},
  dateText: {color: colors.muted, marginTop: 2},
  remark: {color: colors.muted, marginTop: 8, fontSize: 13},
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  label: {color: colors.muted},
  value: {color: colors.text, fontWeight: '700', fontSize: 16},
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  section: {
    color: colors.text,
    fontWeight: '700',
    fontSize: 16,
    marginTop: 22,
    marginBottom: 10,
  },
  cancelEdit: {color: colors.primary, fontWeight: '600', marginBottom: 10},
  formRow: {flexDirection: 'row'},
  input: {
    backgroundColor: colors.inputBg,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: colors.text,
    fontSize: 15,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {color: '#fff', fontSize: 15, fontWeight: '700'},
  error: {color: colors.red, marginTop: 8, textAlign: 'center'},
  returnCard: {
    backgroundColor: colors.card,
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  returnCardActive: {borderColor: colors.primary},
  returnActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  editHint: {color: colors.muted, fontSize: 12},
  deleteLink: {color: colors.red, fontWeight: '700', fontSize: 13},
  empty: {color: colors.muted, textAlign: 'center', marginTop: 12},
});
