// Entry point. AWS Elastic Beanstalk runs "npm start", which runs this file.

const { createApp } = require('./src/app');
const { createStore } = require('./src/db');

const PORT = process.env.PORT || 3000;

const store = createStore(process.env);
const app = createApp(store);

app.listen(PORT, () => {
  console.log(`World Favorites Survey running on port ${PORT} (storage: ${store.kind})`);
});

// Prepare the database in the background so the site starts fast.
store
  .init()
  .then(() => console.log('Storage ready.'))
  .catch((err) => console.error('Storage not ready yet, will retry on the next request:', err.message));
