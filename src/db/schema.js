// Table definitions for Azure SQL Database.
// Each statement is safe to run many times (it only creates a table if it is missing).
// The same SQL is in database/schema.sql so you can run it in the Azure Query editor.

const SCHEMA_STATEMENTS = [
  `IF OBJECT_ID('dbo.Continents', 'U') IS NULL
   CREATE TABLE dbo.Continents (
     Id   INT IDENTITY(1,1) CONSTRAINT PK_Continents PRIMARY KEY,
     Name NVARCHAR(50) NOT NULL CONSTRAINT UQ_Continents_Name UNIQUE
   );`,

  `IF OBJECT_ID('dbo.Foods', 'U') IS NULL
   CREATE TABLE dbo.Foods (
     Id   INT IDENTITY(1,1) CONSTRAINT PK_Foods PRIMARY KEY,
     Name NVARCHAR(50) NOT NULL CONSTRAINT UQ_Foods_Name UNIQUE
   );`,

  `IF OBJECT_ID('dbo.Sports', 'U') IS NULL
   CREATE TABLE dbo.Sports (
     Id   INT IDENTITY(1,1) CONSTRAINT PK_Sports PRIMARY KEY,
     Name NVARCHAR(50) NOT NULL CONSTRAINT UQ_Sports_Name UNIQUE
   );`,

  `IF OBJECT_ID('dbo.SurveyResponses', 'U') IS NULL
   CREATE TABLE dbo.SurveyResponses (
     Id          INT IDENTITY(1,1) CONSTRAINT PK_SurveyResponses PRIMARY KEY,
     FullName    NVARCHAR(100) NOT NULL,
     ContinentId INT NOT NULL CONSTRAINT FK_SurveyResponses_Continents REFERENCES dbo.Continents(Id),
     FoodId      INT NOT NULL CONSTRAINT FK_SurveyResponses_Foods REFERENCES dbo.Foods(Id),
     SportId     INT NOT NULL CONSTRAINT FK_SurveyResponses_Sports REFERENCES dbo.Sports(Id),
     CreatedAt   DATETIME2 NOT NULL CONSTRAINT DF_SurveyResponses_CreatedAt DEFAULT SYSUTCDATETIME(),
     UpdatedAt   DATETIME2 NULL
   );`,
];

module.exports = { SCHEMA_STATEMENTS };
