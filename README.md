# Multi-Tenant SaaS Notes Application

## Multi-Tenancy Approach

**Chosen Strategy: Shared Schema with Tenant ID Column**

This approach uses a single database with a `tenant_id` column in each table to enforce data isolation. This was selected because:

- **Simplicity**: Single database to manage and deploy
- **Cost-effective**: No need for multiple database instances
- **Scalable**: Easy to add new tenants without infrastructure changes
- **Maintenance**: Single schema to update and maintain

### Data Isolation
- All queries include `tenant_id` in WHERE clauses
- Foreign key relationships maintain referential integrity within tenants
- JWT tokens contain tenant information for automatic filtering

## Architecture

### Database Schema
- `tenants`: Stores tenant information and subscription plans
- `users`: User accounts with role-based access (admin/member)
- `notes`: Notes with tenant and user associations

### Authentication
- JWT-based authentication with 24-hour expiration
- Role-based access control (admin/member)
- Tenant isolation enforced at the API level

### Subscription Plans
- **Free Plan**: Maximum 3 notes per tenant
- **Pro Plan**: Unlimited notes
- Upgrade endpoint restricted to admin users only

## API Endpoints

### Health
- `GET /health` - Health check endpoint

### Authentication
- `POST /api/auth/login` - User login

### Notes (Tenant-isolated)
- `GET /api/notes` - List all notes for current tenant
- `POST /api/notes` - Create new note (respects subscription limits)
- `GET /api/notes/:id` - Get specific note
- `PUT /api/notes/:id` - Update note
- `DELETE /api/notes/:id` - Delete note

### Tenant Management
- `POST /api/tenants/:slug/upgrade` - Upgrade tenant to Pro plan (admin only)

## Test Accounts

All accounts use password: `password`

- `admin@acme.test` (Admin, Acme tenant)
- `user@acme.test` (Member, Acme tenant)
- `admin@globex.test` (Admin, Globex tenant)
- `user@globex.test` (Member, Globex tenant)

## Deployment

The application is configured for Vercel deployment with:
- CORS enabled for API access
- In-memory SQLite database (resets on each deployment)
- Environment variables for JWT secret configuration

## Security Features

- Password hashing with bcrypt
- JWT token validation on protected routes
- Role-based access control
- Tenant data isolation
- Input validation and error handling