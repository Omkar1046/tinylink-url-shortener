# TinyLink - URL Shortener

A web application similar to bit.ly for shortening URLs, viewing click statistics, and managing links.

## Features

- **Create Short Links**: Convert long URLs into short, shareable links
- **Custom Codes**: Optionally specify custom short codes (6-8 alphanumeric characters)
- **Click Tracking**: Track total clicks and last clicked time for each link
- **Link Management**: View, search, and delete links from the dashboard
- **Statistics**: Detailed stats page for individual links
- **Health Check**: System health endpoint for monitoring

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Plain CSS
- **Database**: In-memory store (ready for PostgreSQL integration)

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd omkar-project
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file (optional for now, database will be added later):
```bash
DATABASE_URL=postgresql://user:password@localhost:5432/tinylink
BASE_URL=http://localhost:3000
NODE_ENV=development
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## API Endpoints

### Health Check
- `GET /healthz` - Returns system health status

### Links API
- `POST /api/links` - Create a new short link
  - Body: `{ targetUrl: string, code?: string }`
  - Returns: `{ code: string, targetUrl: string, shortUrl: string }`
  - Status 409 if code already exists

- `GET /api/links` - Get all links
  - Returns: Array of link objects

- `GET /api/links/:code` - Get stats for a specific link
  - Returns: Link object with statistics

- `DELETE /api/links/:code` - Delete a link
  - Returns: `{ success: true }`

### Redirect
- `GET /:code` - Redirects to the target URL (302 redirect)
  - Returns 404 if link doesn't exist

## Pages

- `/` - Dashboard (list all links, create new links, delete links)
- `/code/:code` - Statistics page for a specific link
- `/:code` - Redirect to target URL

## Code Validation

- Custom codes must be 6-8 alphanumeric characters: `[A-Za-z0-9]{6,8}`
- URLs must be valid HTTP/HTTPS URLs
- Codes are globally unique across all users

## Database Integration

The current implementation uses an in-memory store. To integrate with PostgreSQL:

1. Update `lib/store.ts` to use a database connection
2. Replace the `LinkStore` class methods with database queries
3. Add database migration scripts if needed

## Deployment

### Vercel (Recommended for Next.js)

1. Push your code to GitHub
2. Import the project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Render

1. Create a new Web Service
2. Connect your GitHub repository
3. Set build command: `npm run build`
4. Set start command: `npm start`
5. Add environment variables

### Railway

1. Create a new project
2. Add a GitHub repository
3. Configure environment variables
4. Deploy

## Environment Variables

- `DATABASE_URL` - PostgreSQL connection string
- `BASE_URL` - Base URL for generating short links (e.g., https://yourdomain.com)
- `NODE_ENV` - Environment (development/production)

## Testing

The application follows specific URL conventions for automated testing:
- All routes must match the specification exactly
- API responses must follow the specified format
- Error codes must match (409 for duplicate codes, 404 for not found)

## License

MIT

