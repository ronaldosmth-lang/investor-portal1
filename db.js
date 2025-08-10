import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

const dbPathDefault = process.env.RAILWAY_STATIC_URL ? '/mnt/data/data.sqlite' : './data.sqlite';
const dbFile = process.env.DATABASE_FILE || dbPathDefault;
const db = new Database(dbFile);

// Initialize schema
db.exec(`
PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS investors (
  id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  access_code_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY,
  investor_id TEXT NOT NULL,
  base_currency TEXT NOT NULL DEFAULT 'USD',
  created_at TEXT NOT NULL,
  FOREIGN KEY (investor_id) REFERENCES investors(id)
);

CREATE TABLE IF NOT EXISTS cash_flows (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  ts TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('deposit','withdrawal')),
  amount REAL NOT NULL,
  note TEXT,
  FOREIGN KEY (account_id) REFERENCES accounts(id)
);

CREATE TABLE IF NOT EXISTS snapshots (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  ts TEXT NOT NULL,
  balance REAL NOT NULL,
  equity REAL NOT NULL,
  open_pl REAL NOT NULL DEFAULT 0,
  closed_pl REAL NOT NULL DEFAULT 0,
  FOREIGN KEY (account_id) REFERENCES accounts(id)
);
`);

export function hashCode(code) {
  const salt = bcrypt.genSaltSync(10);
  return bcrypt.hashSync(code, salt);
}

export function createInvestor({ display_name, access_code_plain }) {
  const id = uuidv4();
  const access_code_hash = hashCode(access_code_plain);
  const created_at = new Date().toISOString();
  db.prepare(
    'INSERT INTO investors (id, display_name, access_code_hash, created_at) VALUES (?, ?, ?, ?)'
  ).run(id, display_name, access_code_hash, created_at);
  return { id, display_name, created_at };
}

export function createAccount({ investor_id, base_currency='USD' }) {
  const id = uuidv4();
  const created_at = new Date().toISOString();
  db.prepare(
    'INSERT INTO accounts (id, investor_id, base_currency, created_at) VALUES (?, ?, ?, ?)'
  ).run(id, investor_id, base_currency, created_at);
  return { id, investor_id, base_currency, created_at };
}

export function findInvestorByCode(code) {
  const investors = db.prepare('SELECT * FROM investors').all();
  for (const inv of investors) {
    if (bcrypt.compareSync(code, inv.access_code_hash)) {
      return inv;
    }
  }
  return null;
}

export function getInvestorAccounts(investor_id) {
  return db.prepare('SELECT * FROM accounts WHERE investor_id = ?').all(investor_id);
}

export function getAccountSummary(account_id) {
  const deposits = db.prepare("SELECT COALESCE(SUM(amount),0) AS amt FROM cash_flows WHERE account_id = ? AND type = 'deposit'").get(account_id).amt || 0;
  const withdrawals = db.prepare("SELECT COALESCE(SUM(amount),0) AS amt FROM cash_flows WHERE account_id = ? AND type = 'withdrawal'").get(account_id).amt || 0;
  const latest = db.prepare('SELECT * FROM snapshots WHERE account_id = ? ORDER BY ts DESC LIMIT 1').get(account_id);

  const balance = latest ? latest.balance : 0;
  const net_invested = deposits - withdrawals;
  const net_gain_pct = net_invested > 0 ? ((balance - net_invested) / net_invested) * 100 : 0;

  return {
    balance,
    deposits,
    withdrawals,
    net_invested,
    net_gain_pct,
    latest_ts: latest ? latest.ts : null
  };
}

export function addCashFlow({ account_id, type, amount, ts=new Date().toISOString(), note=null }) {
  db.prepare('INSERT INTO cash_flows (id, account_id, ts, type, amount, note) VALUES (?, ?, ?, ?, ?, ?)')
    .run(uuidv4(), account_id, ts, type, amount, note);
}

export function addSnapshot({ account_id, balance, equity=null, open_pl=0, closed_pl=0, ts=new Date().toISOString() }) {
  const eq = equity === null ? balance : equity;
  db.prepare('INSERT INTO snapshots (id, account_id, ts, balance, equity, open_pl, closed_pl) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(uuidv4(), account_id, ts, balance, eq, open_pl, closed_pl);
}

export default db;
