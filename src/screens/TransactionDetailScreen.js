import React, {useState, useCallback} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {api} from '../api';
import {colors, money} from '../theme';

function today() {
  return new Date().toISOString().slice(0, 10);
}

export default function TransactionDetailScreen({route}) {
  const {transaction} = route.params;
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [remaining, setRemaining] = useState(transaction.remaining);

  // add-return form
  const [date, setDate] = useState(today());
  const [amount, setAmount] = useState('');
  const [remark, setRemark] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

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

  async function addReturn() {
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
      const res = await api.addReturn({
        transaction_id: transaction.id,
        return_date: date,
        return_amount: parseFloat(amount),
        return_remark: remark.trim() || null,
      });
      setRemaining(res.remaining);
      setAmount('');
      setRemark('');
      setDate(today());
      load();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  const cleared = remaining <= 0;

  return (
    <View style={styles.container}>
      <FlatList
        data={returns}
        keyExtractor={r => String(r.id)}
        contentContainerStyle={{padding: 16, paddingBottom: 40}}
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

            <Text style={styles.section}>Add return</Text>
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
              onPress={addReturn}
              disabled={saving}>
              {saving ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Add return</Text>
              )}
            </TouchableOpacity>

            <Text style={styles.section}>Return history</Text>
            {loading ? (
              <ActivityIndicator color={colors.primary} style={{marginTop: 12}} />
            ) : null}
          </View>
        }
        renderItem={({item}) => (
          <View style={styles.returnCard}>
            <View style={styles.row}>
              <Text style={styles.value}>{money(item.return_amount)}</Text>
              <Text style={styles.dateText}>{item.return_date}</Text>
            </View>
            {item.return_remark ? (
              <Text style={styles.remark}>{item.return_remark}</Text>
            ) : null}
          </View>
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
  section: {
    color: colors.text,
    fontWeight: '700',
    fontSize: 16,
    marginTop: 22,
    marginBottom: 10,
  },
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
  empty: {color: colors.muted, textAlign: 'center', marginTop: 12},
});
