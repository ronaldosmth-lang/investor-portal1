import { createInvestor, createAccount, addCashFlow, addSnapshot } from '../db.js';

const run = async () => {
  const display_name = 'Sample Investor';
  const code = '346791ace';

  const inv = createInvestor({ display_name, access_code_plain: code });
  const acct = createAccount({ investor_id: inv.id, base_currency: 'USD' });

  // Sample deposits and snapshots
  addCashFlow({ account_id: acct.id, type: 'deposit', amount: 5000, note: 'Initial funding', ts: new Date(Date.now()-1000*60*60*24*40).toISOString() });
  addSnapshot({ account_id: acct.id, balance: 5000, ts: new Date(Date.now()-1000*60*60*24*40).toISOString() });

  addSnapshot({ account_id: acct.id, balance: 5250, ts: new Date(Date.now()-1000*60*60*24*35).toISOString() });
  addSnapshot({ account_id: acct.id, balance: 5300, ts: new Date(Date.now()-1000*60*60*24*25).toISOString() });
  addSnapshot({ account_id: acct.id, balance: 5200, ts: new Date(Date.now()-1000*60*60*24*15).toISOString() });

  // Small withdrawal
  addCashFlow({ account_id: acct.id, type: 'withdrawal', amount: 200, note: 'Partial withdrawal', ts: new Date(Date.now()-1000*60*60*24*10).toISOString() });
  addSnapshot({ account_id: acct.id, balance: 5400, ts: new Date(Date.now()-1000*60*60*24*7).toISOString() });

  addSnapshot({ account_id: acct.id, balance: 5575, ts: new Date().toISOString() });

  console.log('Seed complete. Use access code 346791ace to sign in.');
};

run();
