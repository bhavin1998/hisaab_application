import {API_BASE} from './config';

async function request(path, {method = 'GET', body, query} = {}) {
  let url = `${API_BASE}/${path}`;
  if (query) {
    const qs = Object.entries(query)
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
      .join('&');
    if (qs) url += `?${qs}`;
  }

  const opts = {method, headers: {'Content-Type': 'application/json'}};
  if (body) opts.body = JSON.stringify(body);

  let res;
  try {
    res = await fetch(url, opts);
  } catch (e) {
    throw new Error('Network error. Check API_BASE / internet.');
  }

  let data;
  try {
    data = await res.json();
  } catch (e) {
    throw new Error(`Bad response (${res.status}). Check API URL.`);
  }

  if (!res.ok || data.ok === false) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  login: (username, password) =>
    request('login.php', {method: 'POST', body: {username, password}}),

  listTransactions: () => request('transactions.php'),

  addTransaction: t =>
    request('transactions.php', {method: 'POST', body: t}),

  updateTransaction: t =>
    request('transactions.php', {method: 'PUT', body: t}),

  deleteTransaction: id =>
    request('transactions.php', {method: 'DELETE', body: {id}}),

  listReturns: transactionId =>
    request('returns.php', {query: {transaction_id: transactionId}}),

  addReturn: r => request('returns.php', {method: 'POST', body: r}),

  updateReturn: r =>
    request('returns.php', {method: 'PUT', body: r}),

  deleteReturn: id =>
    request('returns.php', {method: 'DELETE', body: {id}}),
};
