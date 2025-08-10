import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { createInvestor, createAccount } from '../db.js';

const rl = readline.createInterface({ input, output });

const main = async () => {
  const name = await rl.question('Investor display name: ');
  const currency = await rl.question('Base currency (e.g., USD): ');
  const code = await rl.question('Access code to assign (keep secret): ');

  const inv = createInvestor({ display_name: name.trim(), access_code_plain: code.trim() });
  const acct = createAccount({ investor_id: inv.id, base_currency: currency.trim() || 'USD' });

  console.log('\nCreated investor:');
  console.log({ id: inv.id, name: name.trim(), account_id: acct.id, base_currency: acct.base_currency });
  console.log('Share this access code with the investor:', code.trim());
  rl.close();
};

main();
