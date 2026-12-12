// Express application: serves the front end and the REST API.

const path = require('path');
const express = require('express');

const LIMITS = { fullName: 100, option: 50 };

const clean = (value) => (typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '');

function validate(body, continents) {
  const data = {
    fullName: clean(body?.fullName),
    continent: clean(body?.continent),
    food: clean(body?.food),
    sport: clean(body?.sport),
  };
  const errors = [];

  if (!data.fullName) errors.push('Name is required.');
  else if (data.fullName.length > LIMITS.fullName) errors.push(`Name must be ${LIMITS.fullName} characters or less.`);

  const match = continents.find((c) => c.toLowerCase() === data.continent.toLowerCase());
  if (!match) errors.push('Please choose a valid continent.');
  else data.continent = match;

  for (const [field, label] of [['food', 'Favorite food'], ['sport', 'Favorite sport']]) {
    if (!data[field]) errors.push(`${label} is required.`);
    else if (data[field].length > LIMITS.option) errors.push(`${label} must be ${LIMITS.option} characters or less.`);
  }

  return { data, errors };
}

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function createApp(store) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '10kb' }));
  app.use(express.static(path.join(__dirname, '..', 'public')));
  // Vue (front-end framework), Bootstrap (UI framework) and its icons are served from the installed npm packages.
  const modules = path.join(__dirname, '..', 'node_modules');
  app.use('/vendor/bootstrap', express.static(path.join(modules, 'bootstrap', 'dist')));
  app.use('/vendor/vue', express.static(path.join(modules, 'vue', 'dist')));
  app.use('/vendor/bootstrap-icons', express.static(path.join(modules, 'bootstrap-icons', 'font')));

  const api = express.Router();

  api.get('/health', (req, res) => {
    res.json({ status: 'ok', storage: store.kind, time: new Date().toISOString() });
  });

  api.get('/options', async (req, res) => {
    res.json(await store.getOptions());
  });

  api.get('/stats', async (req, res) => {
    res.json(await store.stats());
  });

  api.get('/responses', async (req, res) => {
    res.json(await store.list());
  });

  api.get('/responses/:id', async (req, res) => {
    const id = parseId(req.params.id);
    const item = id && (await store.get(id));
    if (!item) return res.status(404).json({ error: 'Response not found.' });
    res.json(item);
  });

  api.post('/responses', async (req, res) => {
    const { continents } = await store.getOptions();
    const { data, errors } = validate(req.body, continents);
    if (errors.length) return res.status(400).json({ errors });
    res.status(201).json(await store.create(data));
  });

  api.put('/responses/:id', async (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return res.status(404).json({ error: 'Response not found.' });
    const { continents } = await store.getOptions();
    const { data, errors } = validate(req.body, continents);
    if (errors.length) return res.status(400).json({ errors });
    const item = await store.update(id, data);
    if (!item) return res.status(404).json({ error: 'Response not found.' });
    res.json(item);
  });

  api.delete('/responses/:id', async (req, res) => {
    const id = parseId(req.params.id);
    if (!id || !(await store.remove(id))) return res.status(404).json({ error: 'Response not found.' });
    res.status(204).end();
  });

  api.use((req, res) => res.status(404).json({ error: 'API endpoint not found.' }));

  app.use('/api', api);

  // Errors from async routes land here (Express 5 forwards them automatically).
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({ errors: ['Invalid JSON body.'] });
    console.error(err);
    res.status(500).json({ error: 'Something went wrong on the server. Please try again in a moment.' });
  });

  return app;
}

module.exports = { createApp };
