import type { AppUser } from '../types';

const ACCOUNTS_KEY = 'your2027:local_accounts';
const SESSION_KEY = 'your2027:local_session';

interface StoredAccount {
  uid: string;
  displayName: string;
  email: string;
  password: string;
}

function readAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as StoredAccount[]) : [];
  } catch {
    return [];
  }
}

function writeAccounts(accounts: StoredAccount[]): void {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

export function getLocalSession(): AppUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AppUser) : null;
  } catch {
    return null;
  }
}

export function localSignUp(
  displayName: string,
  email: string,
  password: string
): AppUser {
  const normalizedEmail = email.trim().toLowerCase();
  const accounts = readAccounts();
  if (accounts.some((a) => a.email === normalizedEmail)) {
    throw new Error('An account with this email already exists.');
  }

  const uid = `local_${crypto.randomUUID()}`;
  const account: StoredAccount = {
    uid,
    displayName: displayName.trim() || 'Friend',
    email: normalizedEmail,
    password,
  };
  accounts.push(account);
  writeAccounts(accounts);

  const user: AppUser = {
    uid: account.uid,
    displayName: account.displayName,
    email: account.email,
    isLocalDemo: true,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  return user;
}

export function localSignIn(email: string, password: string): AppUser {
  const normalizedEmail = email.trim().toLowerCase();
  const accounts = readAccounts();
  const match = accounts.find(
    (a) => a.email === normalizedEmail && a.password === password
  );
  if (!match) {
    throw new Error('Invalid email or password.');
  }

  const user: AppUser = {
    uid: match.uid,
    displayName: match.displayName,
    email: match.email,
    isLocalDemo: true,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  return user;
}

export function localSignOut(): void {
  localStorage.removeItem(SESSION_KEY);
}
