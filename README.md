# CampusFix

CampusFix is a campus maintenance issue management system. Students can report
and follow maintenance issues, administrators can manage users and assign
work, and maintenance staff can update the progress of assigned issues.

## Features

- **Students:** register and sign in, report issues, track issue status, and
  submit feedback.
- **Administrators:** manage students and maintenance staff, review and
  prioritize issues, assign issues to staff, and view the dashboard.
- **Maintenance staff:** view assigned issues and post work progress and
  resolution updates.

## Technology

- ASP.NET Core Web API on .NET 10
- Angular 22 and TypeScript
- SQL Server with Entity Framework Core
- JWT authentication

## Repository layout

```text
CampusFix.API/
  CampusFix.API.slnx
  CampusFix.API/       ASP.NET Core API
campusfix.client/      Angular client
```

## Prerequisites

- .NET 10 SDK
- Node.js and npm
- SQL Server
- Entity Framework Core CLI (`dotnet-ef`) for applying migrations

## Setup

### Configure the API

The API's default connection string is in
`CampusFix.API/CampusFix.API/appsettings.json`. Update it to point to your SQL
Server instance, or override it with .NET user secrets.

The API also requires JWT configuration. Set a private signing key and the
issuer and audience values using user secrets; do not commit real keys:

```powershell
$api = ".\CampusFix.API\CampusFix.API\CampusFix.API.csproj"
dotnet user-secrets set "Jwt:Key" "<a-long-random-secret>" --project $api
dotnet user-secrets set "Jwt:Issuer" "<your-issuer>" --project $api
dotnet user-secrets set "Jwt:Audience" "<your-audience>" --project $api
```

Restore dependencies and apply the database migrations from the repository
root:

```powershell
dotnet restore .\CampusFix.API\CampusFix.API.slnx
dotnet ef database update --project .\CampusFix.API\CampusFix.API\CampusFix.API.csproj --startup-project .\CampusFix.API\CampusFix.API\CampusFix.API.csproj
```

Run the API with its HTTPS development profile:

```powershell
dotnet run --project .\CampusFix.API\CampusFix.API\CampusFix.API.csproj --launch-profile https
```

The API listens at `https://localhost:7117` and `http://localhost:5092`. The
Angular development proxy forwards `/api` requests to the HTTPS API.

### Configure and run the client

In a second terminal, install the client dependencies and start Angular:

```powershell
cd .\campusfix.client
npm ci
npm start
```

Open `http://localhost:4200`.

## Tests

Run the Angular unit tests from `campusfix.client`:

```powershell
npm test
```

Build the client for production with:

```powershell
npm run build
```

## Deployment

### Vercel frontend

Import the GitHub repository into Vercel and set the project root to
`campusfix.client`. The build command and output directory are configured in
`campusfix.client/vercel.json`. Its rewrite sends `/api` requests to the Render
API service. If the Render service receives a different hostname, update that
rewrite to match it and redeploy the frontend.

### Render API

Create a Render Blueprint from the repository using the root `render.yaml`.
It builds the API using the root `Dockerfile`. Add the production SQL Server
connection string, JWT key, issuer, audience, initial admin email and password,
and Vercel origin when prompted; keep these values in Render's environment
settings and out of source control. The SQL Server must be hosted separately
and allow connections from the deployed Render service. Outside Development,
the API refuses to seed an administrator unless the initial admin credentials
are configured.

Apply the EF Core migrations to that production database before serving
traffic. The Render service is named `campusfix-api`; the Vercel rewrite
expects its default `campusfix-api.onrender.com` hostname.
