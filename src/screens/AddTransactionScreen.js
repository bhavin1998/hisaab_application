import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import {api} from '../api';
import {colors} from '../theme';

function today() {
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD
}

export default function AddTransactionScreen({navigation}) {
  const [name, setName] = useState('');
  const [date, setDate] = useState(today());
  const [amount, setAmount] = useState('');
  const [remark, setRemark] = useState('');
  const [saving, setSaving] = useState(false);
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
      await api.addTransaction({
        name: name.trim(),
        out_date: date,
        out_amount: parseFloat(amount),
        out_remark: remark.trim() || null,
      });
      navigation.goBack();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{padding: 20}}>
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

      <TouchableOpacity style={styles.button} onPress={save} disabled={saving}>
        {saving ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Save transaction</Text>
        )}
      </TouchableOpacity>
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
  error: {color: colors.red, marginBottom: 12, textAlign: 'center'},
});
