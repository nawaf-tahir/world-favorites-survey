// SQL Server storage (Amazon RDS for SQL Server), using the "mssql" package.
// Connection details come from environment variables (Elastic Beanstalk > Configuration > Environment properties).

const sql = require('mssql');
const { SCHEMA_STATEMENTS } = require('./schema');
const { CONTINENTS, FOODS, SPORTS } = require('./seedData');

// Only these table names are ever put into SQL text (never user input).
const LOOKUP_TABLES = { continents: 'dbo.Continents', foods: 'dbo.Foods', sports: 'dbo.Sports' };

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function createSqlStore(env) {
  const config = {
    server: env.DB_SERVER,
    database: env.DB_NAME,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    port: Number(env.DB_PORT || 1433),
    // Connection is always encrypted. Amazon RDS uses its own certificate authority,
    // so set DB_TRUST_SERVER_CERTIFICATE=true there.
    options: { encrypt: true, trustServerCertificate: env.DB_TRUST_SERVER_CERTIFICATE === 'true' },
    pool: { max: 10, min: 0, idleTimeoutMillis: 30000 },
    connectionTimeout: 60000,
    requestTimeout: 30000,
  };

  let readyPromise = null;

  async function connectWithRetry(attempts = 3) {
    for (let i = 1; ; i++) {
      try {
        return await new sql.ConnectionPool(config).connect();
      } catch (err) {
        if (i >= attempts) throw err;
        console.warn(`Database connection attempt ${i} failed (${err.message}). Retrying...`);
        await sleep(5000 * i);
      }
    }
  }

  // Amazon RDS for SQL Server does not create a database for you, so create it if missing.
  async function ensureDatabase() {
    if (!/^[A-Za-z0-9_]+$/.test(config.database)) throw new Error('DB_NAME may only contain letters, numbers and _');
    const master = await new sql.ConnectionPool({ ...config, database: 'master' }).connect();
    try {
      await master.request().query(`IF DB_ID('${config.database}') IS NULL CREATE DATABASE [${config.database}];`);
    } finally {
      await master.close();
    }
  }

  async function setup() {
    try {
      await ensureDatabase();
    } catch (err) {
      console.warn(`Could not check/create database "${config.database}": ${err.message}`);
    }
    const pool = await connectWithRetry();
    for (const statement of SCHEMA_STATEMENTS) {
      await pool.request().query(statement);
    }
    const seeds = { continents: CONTINENTS, foods: FOODS, sports: SPORTS };
    for (const [key, names] of Object.entries(seeds)) {
      for (const name of names) {
        await pool
          .request()
          .input('name', sql.NVarChar(50), name)
          .query(`IF NOT EXISTS (SELECT 1 FROM ${LOOKUP_TABLES[key]} WHERE Name = @name)
                    INSERT INTO ${LOOKUP_TABLES[key]} (Name) VALUES (@name);`);
      }
    }
    return pool;
  }

  // Connect + create tables once. If it fails, the next request tries again.
  function ready() {
    if (!readyPromise) {
      readyPromise = setup().catch((err) => {
        readyPromise = null;
        throw err;
      });
    }
    return readyPromise;
  }

  async function lookupId(pool, key, name) {
    const result = await pool
      .request()
      .input('name', sql.NVarChar(50), name)
      .query(`SELECT Id FROM ${LOOKUP_TABLES[key]} WHERE Name = @name;`);
    return result.recordset[0]?.Id ?? null;
  }

  async function findOrCreateId(pool, key, name) {
    const table = LOOKUP_TABLES[key];
    const result = await pool
      .request()
      .input('name', sql.NVarChar(50), name)
      .query(`DECLARE @id INT = (SELECT Id FROM ${table} WHERE Name = @name);
              IF @id IS NULL
              BEGIN
                INSERT INTO ${table} (Name) VALUES (@name);
                SET @id = SCOPE_IDENTITY();
              END
              SELECT @id AS Id;`);
    return result.recordset[0].Id;
  }

  async function resolveIds(pool, { continent, food, sport }) {
    return {
      continentId: await lookupId(pool, 'continents', continent),
      foodId: await findOrCreateId(pool, 'foods', food),
      sportId: await findOrCreateId(pool, 'sports', sport),
    };
  }

  const SELECT_RESPONSES = `
    SELECT r.Id AS id, r.FullName AS fullName, c.Name AS continent, f.Name AS food,
           s.Name AS sport, r.CreatedAt AS createdAt, r.UpdatedAt AS updatedAt
    FROM dbo.SurveyResponses r
    JOIN dbo.Continents c ON c.Id = r.ContinentId
    JOIN dbo.Foods f      ON f.Id = r.FoodId
    JOIN dbo.Sports s     ON s.Id = r.SportId`;

  async function countBy(pool, column, key) {
    const result = await pool.request().query(`
      SELECT t.Name AS name, COUNT(*) AS [count]
      FROM dbo.SurveyResponses r
      JOIN ${LOOKUP_TABLES[key]} t ON t.Id = r.${column}
      GROUP BY t.Name
      ORDER BY [count] DESC, t.Name;`);
    return result.recordset;
  }

  return {
    kind: 'sql-server',

    init: ready,

    async getOptions() {
      const pool = await ready();
      const names = async (key) =>
        (await pool.request().query(`SELECT Name FROM ${LOOKUP_TABLES[key]} ORDER BY Name;`)).recordset.map(
          (row) => row.Name
        );
      return { continents: await names('continents'), foods: await names('foods'), sports: await names('sports') };
    },

    async list() {
      const pool = await ready();
      return (await pool.request().query(`${SELECT_RESPONSES} ORDER BY r.Id DESC;`)).recordset;
    },

    async get(id) {
      const pool = await ready();
      const result = await pool.request().input('id', sql.Int, id).query(`${SELECT_RESPONSES} WHERE r.Id = @id;`);
      return result.recordset[0] || null;
    },

    async create(data) {
      const pool = await ready();
      const ids = await resolveIds(pool, data);
      const result = await pool
        .request()
        .input('fullName', sql.NVarChar(100), data.fullName)
        .input('continentId', sql.Int, ids.continentId)
        .input('foodId', sql.Int, ids.foodId)
        .input('sportId', sql.Int, ids.sportId)
        .query(`INSERT INTO dbo.SurveyResponses (FullName, ContinentId, FoodId, SportId)
                OUTPUT INSERTED.Id AS id
                VALUES (@fullName, @continentId, @foodId, @sportId);`);
      return this.get(result.recordset[0].id);
    },

    async update(id, data) {
      const pool = await ready();
      const ids = await resolveIds(pool, data);
      const result = await pool
        .request()
        .input('id', sql.Int, id)
        .input('fullName', sql.NVarChar(100), data.fullName)
        .input('continentId', sql.Int, ids.continentId)
        .input('foodId', sql.Int, ids.foodId)
        .input('sportId', sql.Int, ids.sportId)
        .query(`UPDATE dbo.SurveyResponses
                SET FullName = @fullName, ContinentId = @continentId, FoodId = @foodId,
                    SportId = @sportId, UpdatedAt = SYSUTCDATETIME()
                WHERE Id = @id;`);
      return result.rowsAffected[0] > 0 ? this.get(id) : null;
    },

    async remove(id) {
      const pool = await ready();
      const result = await pool.request().input('id', sql.Int, id).query('DELETE FROM dbo.SurveyResponses WHERE Id = @id;');
      return result.rowsAffected[0] > 0;
    },

    async stats() {
      const pool = await ready();
      const total = (await pool.request().query('SELECT COUNT(*) AS total FROM dbo.SurveyResponses;')).recordset[0].total;
      return {
        total,
        byContinent: await countBy(pool, 'ContinentId', 'continents'),
        byFood: await countBy(pool, 'FoodId', 'foods'),
        bySport: await countBy(pool, 'SportId', 'sports'),
      };
    },
  };
}

module.exports = { createSqlStore };
