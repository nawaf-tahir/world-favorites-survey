-- World Favorites Survey: database tables
-- The app creates these automatically on first start.
-- You do NOT need to run this script. It is here for documentation, and the
-- SELECT queries at the bottom are useful for your database screenshots
-- (connect with SQL Server Management Studio or VS Code using the RDS endpoint).

IF OBJECT_ID('dbo.Continents', 'U') IS NULL
CREATE TABLE dbo.Continents (
  Id   INT IDENTITY(1,1) CONSTRAINT PK_Continents PRIMARY KEY,
  Name NVARCHAR(50) NOT NULL CONSTRAINT UQ_Continents_Name UNIQUE
);

IF OBJECT_ID('dbo.Foods', 'U') IS NULL
CREATE TABLE dbo.Foods (
  Id   INT IDENTITY(1,1) CONSTRAINT PK_Foods PRIMARY KEY,
  Name NVARCHAR(50) NOT NULL CONSTRAINT UQ_Foods_Name UNIQUE
);

IF OBJECT_ID('dbo.Sports', 'U') IS NULL
CREATE TABLE dbo.Sports (
  Id   INT IDENTITY(1,1) CONSTRAINT PK_Sports PRIMARY KEY,
  Name NVARCHAR(50) NOT NULL CONSTRAINT UQ_Sports_Name UNIQUE
);

IF OBJECT_ID('dbo.SurveyResponses', 'U') IS NULL
CREATE TABLE dbo.SurveyResponses (
  Id          INT IDENTITY(1,1) CONSTRAINT PK_SurveyResponses PRIMARY KEY,
  FullName    NVARCHAR(100) NOT NULL,
  ContinentId INT NOT NULL CONSTRAINT FK_SurveyResponses_Continents REFERENCES dbo.Continents(Id),
  FoodId      INT NOT NULL CONSTRAINT FK_SurveyResponses_Foods REFERENCES dbo.Foods(Id),
  SportId     INT NOT NULL CONSTRAINT FK_SurveyResponses_Sports REFERENCES dbo.Sports(Id),
  CreatedAt   DATETIME2 NOT NULL CONSTRAINT DF_SurveyResponses_CreatedAt DEFAULT SYSUTCDATETIME(),
  UpdatedAt   DATETIME2 NULL
);

-- Default dropdown options
IF NOT EXISTS (SELECT 1 FROM dbo.Continents WHERE Name = N'Africa') INSERT INTO dbo.Continents (Name) VALUES (N'Africa');
IF NOT EXISTS (SELECT 1 FROM dbo.Continents WHERE Name = N'Antarctica') INSERT INTO dbo.Continents (Name) VALUES (N'Antarctica');
IF NOT EXISTS (SELECT 1 FROM dbo.Continents WHERE Name = N'Asia') INSERT INTO dbo.Continents (Name) VALUES (N'Asia');
IF NOT EXISTS (SELECT 1 FROM dbo.Continents WHERE Name = N'Europe') INSERT INTO dbo.Continents (Name) VALUES (N'Europe');
IF NOT EXISTS (SELECT 1 FROM dbo.Continents WHERE Name = N'North America') INSERT INTO dbo.Continents (Name) VALUES (N'North America');
IF NOT EXISTS (SELECT 1 FROM dbo.Continents WHERE Name = N'Oceania') INSERT INTO dbo.Continents (Name) VALUES (N'Oceania');
IF NOT EXISTS (SELECT 1 FROM dbo.Continents WHERE Name = N'South America') INSERT INTO dbo.Continents (Name) VALUES (N'South America');
IF NOT EXISTS (SELECT 1 FROM dbo.Foods WHERE Name = N'African') INSERT INTO dbo.Foods (Name) VALUES (N'African');
IF NOT EXISTS (SELECT 1 FROM dbo.Foods WHERE Name = N'Arab') INSERT INTO dbo.Foods (Name) VALUES (N'Arab');
IF NOT EXISTS (SELECT 1 FROM dbo.Foods WHERE Name = N'Chinese') INSERT INTO dbo.Foods (Name) VALUES (N'Chinese');
IF NOT EXISTS (SELECT 1 FROM dbo.Foods WHERE Name = N'Continental') INSERT INTO dbo.Foods (Name) VALUES (N'Continental');
IF NOT EXISTS (SELECT 1 FROM dbo.Foods WHERE Name = N'Indian') INSERT INTO dbo.Foods (Name) VALUES (N'Indian');
IF NOT EXISTS (SELECT 1 FROM dbo.Foods WHERE Name = N'Italian') INSERT INTO dbo.Foods (Name) VALUES (N'Italian');
IF NOT EXISTS (SELECT 1 FROM dbo.Foods WHERE Name = N'Japanese') INSERT INTO dbo.Foods (Name) VALUES (N'Japanese');
IF NOT EXISTS (SELECT 1 FROM dbo.Foods WHERE Name = N'Mexican') INSERT INTO dbo.Foods (Name) VALUES (N'Mexican');
IF NOT EXISTS (SELECT 1 FROM dbo.Foods WHERE Name = N'Pakistani') INSERT INTO dbo.Foods (Name) VALUES (N'Pakistani');
IF NOT EXISTS (SELECT 1 FROM dbo.Foods WHERE Name = N'Thai') INSERT INTO dbo.Foods (Name) VALUES (N'Thai');
IF NOT EXISTS (SELECT 1 FROM dbo.Sports WHERE Name = N'Badminton') INSERT INTO dbo.Sports (Name) VALUES (N'Badminton');
IF NOT EXISTS (SELECT 1 FROM dbo.Sports WHERE Name = N'Baseball') INSERT INTO dbo.Sports (Name) VALUES (N'Baseball');
IF NOT EXISTS (SELECT 1 FROM dbo.Sports WHERE Name = N'Basketball') INSERT INTO dbo.Sports (Name) VALUES (N'Basketball');
IF NOT EXISTS (SELECT 1 FROM dbo.Sports WHERE Name = N'Cricket') INSERT INTO dbo.Sports (Name) VALUES (N'Cricket');
IF NOT EXISTS (SELECT 1 FROM dbo.Sports WHERE Name = N'Football') INSERT INTO dbo.Sports (Name) VALUES (N'Football');
IF NOT EXISTS (SELECT 1 FROM dbo.Sports WHERE Name = N'Formula 1') INSERT INTO dbo.Sports (Name) VALUES (N'Formula 1');
IF NOT EXISTS (SELECT 1 FROM dbo.Sports WHERE Name = N'Hockey') INSERT INTO dbo.Sports (Name) VALUES (N'Hockey');
IF NOT EXISTS (SELECT 1 FROM dbo.Sports WHERE Name = N'Tennis') INSERT INTO dbo.Sports (Name) VALUES (N'Tennis');
IF NOT EXISTS (SELECT 1 FROM dbo.Sports WHERE Name = N'Volleyball') INSERT INTO dbo.Sports (Name) VALUES (N'Volleyball');

-- Useful queries for your database screenshots
SELECT * FROM dbo.Continents;
SELECT * FROM dbo.Foods;
SELECT * FROM dbo.Sports;
SELECT * FROM dbo.SurveyResponses;

-- Responses with names instead of IDs
SELECT r.Id, r.FullName, c.Name AS Continent, f.Name AS FavoriteFood, s.Name AS FavoriteSport, r.CreatedAt, r.UpdatedAt
FROM dbo.SurveyResponses r
JOIN dbo.Continents c ON c.Id = r.ContinentId
JOIN dbo.Foods f      ON f.Id = r.FoodId
JOIN dbo.Sports s     ON s.Id = r.SportId
ORDER BY r.Id;
