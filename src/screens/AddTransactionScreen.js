import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {api} from '../api';
import {colors} from '../theme';
import {useToast} from '../components/Toast';

function today() {
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD
}

export default function AddTransactionScreen({navigation, route}) {
  const toast = useToast();
  const insets = useSafeAreaInsets();
  // Edit mode when an existing transaction is passed in.
  const editing = route.params?.transaction;

  const [name, setName] = useState(editing?.name ?? '');
  const [date, setDate] = useState(editing?.out_date ?? today());
  const [amount, setAmount] = useState(
    editing != null ? String(editing.out_amount) : '',
  );
  const [remark, setRemark] = useState(editing?.out_remark ?? '');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  async function save() {
    setError('');
    if (!name.trim() || !date.trim() || !amount) {
      setError('Name, date and amount required');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setError('Date must be YYYY-MM-DD');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        out_date: date,
        out_amount: parseFloat(amount),
        out_remark: remark.trim() || null,
      };
      if (editing) {
        await api.updateTransaction({id: editing.id, ...payload});
        toast.show('Transaction updated');
      } else {
        await api.addTransaction(payload);
        toast.show('Transaction added');
      }
      navigation.goBack();
    } catch (e) {
      setError(e.message);
      toast.show(e.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  function confirmDelete() {
    Alert.alert(
      'Delete transaction',
      `Delete "${editing.name}" and all its returns? This cannot be undone.`,
      [
        {text: 'Cancel', style: 'cancel'},
        {text: 'Delete', style: 'destructive', onPress: doDelete},
      ],
    );
  }

  async function doDelete() {
    setError('');
    setDeleting(true);
    try {
      await api.deleteTransaction(editing.id);
      toast.show('Transaction deleted');
      // pop back to the list (skip the now-stale detail screen)
      navigation.navigate('List');
    } catch (e) {
      setError(e.message);
      toast.show(e.message, 'error');
      setDeleting(false);
    }
  }

  const busy = saving || deleting;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{padding: 20, paddingBottom: insets.bottom + 40}}>
      <Field label="Name">
        <TextInput
          style={styles.input}
          placeholder="Who got the money"
          placeholderTextColor={colors.muted}
          value={name}
          onChangeText={setName}
        />
      </Field>

      <Field label="Date (YYYY-MM-DD)">
        <TextInput
          style={styles.input}
          placeholder="2026-06-17"
          placeholderTextColor={colors.muted}
          value={date}
          onChangeText={setDate}
        />
      </Field>

      <Field label="Amount sent">
        <TextInput
          style={styles.input}
          placeholder="0"
          placeholderTextColor={colors.muted}
          keyboardType="numeric"
          value={amount}
          onChangeText={setAmount}
        />
      </Field>

      <Field label="Remark (optional)">
        <TextInput
          style={[styles.input, styles.multiline]}
          placeholder="Why / notes"
          placeholderTextColor={colors.muted}
          multiline
          value={remark}
          onChangeText={setRemark}
        />
      </Field>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TouchableOpacity style={styles.button} onPress={save} disabled={busy}>
        {saving ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>
            {editing ? 'Save changes' : 'Save transaction'}
          </Text>
        )}
      </TouchableOpacity>

      {editing ? (
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={confirmDelete}
          disabled={busy}>
          {deleting ? (
            <ActivityIndicator color={colors.red} />
          ) : (
            <Text style={styles.deleteText}>Delete transaction</Text>
          )}
        </TouchableOpacity>
      ) : null}
    </ScrollView>
  );
}

function Field({label, children}) {
  return (
    <View style={{marginBottom: 16}}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: colors.bg},
  label: {color: colors.muted, marginBottom: 6, fontSize: 13},
  input: {
    backgroundColor: colors.inputBg,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: colors.text,
    fontSize: 16,
  },
  multiline: {height: 90, textAlignVertical: 'top'},
  button: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {color: '#fff', fontSize: 16, fontWeight: '700'},
  deleteButton: {
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 1,
    borderColor: colors.red,
  },
  deleteText: {color: colors.red, fontSize: 16, fontWeight: '700'},
  error: {color: colors.red, marginBottom: 12, textAlign: 'center'},
});
