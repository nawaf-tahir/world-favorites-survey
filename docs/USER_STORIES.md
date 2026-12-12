# User Stories: World Favorites Survey

These User Stories are tracked as work items in Azure DevOps Boards (Agile process).
The same stories are in `azure-devops-user-stories.csv`, ready to import.

Priority: 1 = Must Have, 2 = Should Have, 3 = Nice to Have.

## Summary

| ID | Title | Area | Priority | Story Points |
|---|---|---|---|---|
| US-01 | Submit My Survey Response | Survey Form | 1 | 3 |
| US-02 | Choose Options from Drop-Down Lists | Survey Form | 1 | 2 |
| US-03 | Add My Own Food or Sport | Survey Form | 2 | 3 |
| US-04 | View All Responses | Response List | 1 | 2 |
| US-05 | Search & Filter Responses | Response List | 3 | 2 |
| US-06 | Update a Response | Response List | 1 | 3 |
| US-07 | Delete a Response | Response List | 1 | 2 |
| US-08 | See Summary Statistics | Dashboard | 2 | 3 |
| US-09 | Validate Form Input | Survey Form | 2 | 2 |
| US-10 | Use the App on Mobile | User Experience | 3 | 1 |
| US-11 | Provide a REST API Endpoint | Back End | 1 | 5 |
| US-12 | Store Data in Amazon RDS SQL Server | Database | 1 | 5 |
| US-13 | Keep Source Code in GitHub | DevOps | 1 | 1 |
| US-14 | Continuous Deployment to AWS | DevOps | 1 | 3 |

## Details

### US-01: Submit My Survey Response

As a Visitor, I want to enter my name, continent, favorite food and favorite sport, so that my preferences are saved in the database.

Area: Survey Form | Priority: 1 | Story Points: 3

Acceptance Criteria:

- Form has Name, Continent, Favorite Food and Favorite Sport fields
- Clicking Save Response stores the record in the database
- A success message is shown after saving
- The new response appears in the list without reloading the page

### US-02: Choose Options from Drop-Down Lists

As a Visitor, I want to pick my continent, food and sport from drop-down lists, so that filling the form is quick and the data stays consistent.

Area: Survey Form | Priority: 1 | Story Points: 2

Acceptance Criteria:

- Continent, Food and Sport lists are loaded from the database
- Continent can only be one of the 7 continents
- Lists are sorted alphabetically

### US-03: Add My Own Food or Sport

As a Visitor, I want to type my own food or sport when it is not in the list, so that I can share my real favorite.

Area: Survey Form | Priority: 2 | Story Points: 3

Acceptance Criteria:

- Food and Sport lists have an Other (type your own) option
- Choosing Other shows a text box
- A new value is saved in the lookup table and shows in the list for the next user

### US-04: View All Responses

As a Visitor, I want to see a list of all survey responses, so that I can see what other people like.

Area: Response List | Priority: 1 | Story Points: 2

Acceptance Criteria:

- All responses are shown in a table, newest first
- Table shows Name, Continent, Food, Sport and Date Added
- A friendly message is shown when there is no data

### US-05: Search & Filter Responses

As a Visitor, I want to search by name, food or sport and filter by continent, so that I can quickly find the responses I am interested in.

Area: Response List | Priority: 3 | Story Points: 2

Acceptance Criteria:

- Search box filters the table while typing
- Continent filter shows only the selected continent
- A message is shown when nothing matches

### US-06: Update a Response

As a Visitor, I want to edit an existing response, so that I can fix a mistake or change my favorites.

Area: Response List | Priority: 1 | Story Points: 3

Acceptance Criteria:

- Each row has an Edit button
- Clicking Edit loads the record into the form
- Clicking Update Response saves the changes and sets the Updated date
- Cancel button leaves edit mode without saving

### US-07: Delete a Response

As a Visitor, I want to delete a response, so that wrong or unwanted records can be removed.

Area: Response List | Priority: 1 | Story Points: 2

Acceptance Criteria:

- Each row has a Delete button
- A confirmation pop-up is shown before deleting
- The record is removed from the database and the list

### US-08: See Summary Statistics

As a Visitor, I want to see the most popular continents, foods and sports, so that I can compare my favorites with everyone else.

Area: Dashboard | Priority: 2 | Story Points: 3

Acceptance Criteria:

- Total number of responses is shown
- Top 5 continents, foods and sports are shown with count and percentage bars
- Statistics update right after add, edit or delete

### US-09: Validate Form Input

As a Visitor, I want to see clear error messages when I miss a field, so that I know what to fix before saving.

Area: Survey Form | Priority: 2 | Story Points: 2

Acceptance Criteria:

- Name, Continent, Food and Sport are required
- Name max 100 characters, Food and Sport max 50 characters
- Server also validates the data and returns clear errors (HTTP 400)

### US-10: Use the App on Mobile

As a Visitor, I want to use the app on my phone, so that I can answer the survey from anywhere.

Area: User Experience | Priority: 3 | Story Points: 1

Acceptance Criteria:

- Layout is responsive using Bootstrap
- Table scrolls sideways on small screens
- Buttons and fields are easy to use on touch screens

### US-11: Provide a REST API Endpoint

As a Developer, I want to have a REST API for the survey data, so that the front end and other apps can consume the data.

Area: Back End | Priority: 1 | Story Points: 5

Acceptance Criteria:

- GET /api/responses lists all records and GET /api/responses/{id} returns one
- POST, PUT and DELETE /api/responses support add, update and delete
- GET /api/options, GET /api/stats and GET /api/health are available
- API returns JSON and proper HTTP status codes (200, 201, 204, 400, 404, 500)

### US-12: Store Data in Amazon RDS SQL Server

As a Developer, I want to store the data in an Amazon RDS for SQL Server database with related tables, so that the data is saved safely and is normalized.

Area: Database | Priority: 1 | Story Points: 5

Acceptance Criteria:

- Tables Continents, Foods, Sports and SurveyResponses are created
- SurveyResponses uses Foreign Keys to the 3 lookup tables
- Database login details are kept in Elastic Beanstalk Environment Properties, not in the code
- All queries use parameters to prevent SQL Injection

### US-13: Keep Source Code in GitHub

As a Developer, I want to keep the source code in a public GitHub repository, so that changes are tracked and the code can be reviewed.

Area: DevOps | Priority: 1 | Story Points: 1

Acceptance Criteria:

- Public GitHub repository is created
- Code is pushed to the main branch
- node_modules and secrets are excluded with .gitignore
- README explains how to run and deploy the app

### US-14: Continuous Deployment to AWS

As a Developer, I want to deploy automatically to AWS Elastic Beanstalk when I push to GitHub, so that the live site is always up to date.

Area: DevOps | Priority: 1 | Story Points: 3

Acceptance Criteria:

- GitHub Actions workflow runs on every push to main
- The workflow runs the tests first and only deploys if all tests pass
- The app is reachable on a public elasticbeanstalk.com URL
