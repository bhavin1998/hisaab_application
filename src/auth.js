import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'hisaab_user';

export async function saveUser(user) {
  await AsyncStorage.setItem(KEY, JSON.stringify(user));
}

export async function getUser() {
  const raw = await AsyncStorage.getItem(KEY);
  return raw ? JSON.parse(raw) : null;
}

export async function clearUser() {
  await AsyncStorage.removeItem(KEY);
}
