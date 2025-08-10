import express from 'express';
import path from 'path';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import cookieSession from 'cookie-session';
import dayjs from 'dayjs';
import expressLayouts from 'express-ejs-layouts';
import {
  findInvestorByCode,
  getInvestorAccounts,
  getAccountSummary
} from './db.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(process.cwd(), 'views'));
app.set('layout', 'layout');

app.use(expressLayouts);
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(process.cwd(), 'public')));
app.use(helmet());
app.use(morgan('dev'));

app.use(rateLimit({
  windowMs: 60 * 1000,
  max: 120
}));

app.use(cookieSession({
  name: 'session',
  secret: process.env.SESSION_SECRET || 'dev_secret_change_me',
  httpOnly: true,
  sameSite: 'lax',
  secure: false // set true behind HTTPS in production
}));

app.use((req, res, next) => {
  res.locals.signedIn = !!req.session?.investor;
  res.locals.dayjs = dayjs;
  next();
});

function requireAuth(req, res, next) {
  if (!req.session || !req.session.investor) {
    return res.redirect('/invest');
  }
  next();
}

app.get('/', (req, res) => {
  res.render('landing', { title: 'Investor Portal - Home' });
});

app.get('/invest', (req, res) => {
  res.render('code', { title: 'Investor Access', error: null });
});

app.post('/invest', (req, res) => {
  const code = (req.body.code || '').trim();
  if (!code) return res.render('code', { title: 'Investor Access', error: 'Please enter your access code.' });
  const investor = findInvestorByCode(code);
  if (!investor) return res.render('code', { title: 'Investor Access', error: 'Invalid access code.' });

  req.session.investor = { id: investor.id, name: investor.display_name };
  res.redirect('/dashboard');
});

app.get('/dashboard', requireAuth, (req, res) => {
  const investor_id = req.session.investor.id;
  const accounts = getInvestorAccounts(investor_id);
  const summaries = accounts.map(a => ({ account: a, summary: getAccountSummary(a.id) }));
  res.render('dashboard', {
    title: 'Dashboard',
    investor: req.session.investor,
    summaries
  });
});

app.post('/logout', (req, res) => {
  req.session = null;
  res.redirect('/');
});

app.use((req, res) => {
  res.status(404).render('landing', { title: 'Investor Portal - Home' });
});

app.listen(PORT, () => {
  console.log(`Investor portal running on http://localhost:${PORT}`);
});
