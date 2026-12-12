// In-memory storage used for local development and automated tests.
// It behaves like the SQL store but data is lost when the app stops.

const { CONTINENTS, FOODS, SPORTS } = require('./seedData');

function createMemoryStore() {
  const lookups = { continents: [], foods: [], sports: [] };
  const counters = { continents: 0, foods: 0, sports: 0, responses: 0 };
  let responses = [];
  let ready = false;

  const add = (table, name) => {
    const item = { id: ++counters[table], name };
    lookups[table].push(item);
    return item;
  };
  const find = (table, name) =>
    lookups[table].find((i) => i.name.toLowerCase() === name.toLowerCase());
  const findOrCreate = (table, name) => find(table, name) || add(table, name);
  const nameOf = (table, id) => lookups[table].find((i) => i.id === id).name;
  const byName = (a, b) => a.localeCompare(b);

  const toView = (r) => ({
    id: r.id,
    fullName: r.fullName,
    continent: nameOf('continents', r.continentId),
    food: nameOf('foods', r.foodId),
    sport: nameOf('sports', r.sportId),
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  });

  const countBy = (field, table) => {
    const counts = new Map();
    for (const r of responses) {
      const name = nameOf(table, r[field]);
      counts.set(name, (counts.get(name) || 0) + 1);
    }
    return [...counts.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  };

  return {
    kind: 'memory',

    async init() {
      if (ready) return;
      CONTINENTS.forEach((n) => add('continents', n));
      FOODS.forEach((n) => add('foods', n));
      SPORTS.forEach((n) => add('sports', n));
      ready = true;
    },

    async getOptions() {
      await this.init();
      return {
        continents: lookups.continents.map((i) => i.name).sort(byName),
        foods: lookups.foods.map((i) => i.name).sort(byName),
        sports: lookups.sports.map((i) => i.name).sort(byName),
      };
    },

    async list() {
      await this.init();
      return [...responses].sort((a, b) => b.id - a.id).map(toView);
    },

    async get(id) {
      await this.init();
      const r = responses.find((x) => x.id === id);
      return r ? toView(r) : null;
    },

    async create({ fullName, continent, food, sport }) {
      await this.init();
      const r = {
        id: ++counters.responses,
        fullName,
        continentId: find('continents', continent).id,
        foodId: findOrCreate('foods', food).id,
        sportId: findOrCreate('sports', sport).id,
        createdAt: new Date().toISOString(),
        updatedAt: null,
      };
      responses.push(r);
      return toView(r);
    },

    async update(id, { fullName, continent, food, sport }) {
      await this.init();
      const r = responses.find((x) => x.id === id);
      if (!r) return null;
      Object.assign(r, {
        fullName,
        continentId: find('continents', continent).id,
        foodId: findOrCreate('foods', food).id,
        sportId: findOrCreate('sports', sport).id,
        updatedAt: new Date().toISOString(),
      });
      return toView(r);
    },

    async remove(id) {
      await this.init();
      const before = responses.length;
      responses = responses.filter((x) => x.id !== id);
      return responses.length < before;
    },

    async stats() {
      await this.init();
      return {
        total: responses.length,
        byContinent: countBy('continentId', 'continents'),
        byFood: countBy('foodId', 'foods'),
        bySport: countBy('sportId', 'sports'),
      };
    },
  };
}

module.exports = { createMemoryStore };
