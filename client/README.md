# Pemburu Komen Judol Frontend

A modern React application providing a user interface for YouTube content creators to manage their videos, analyze channel statistics, and moderate comments.

## Features

- Modern, responsive UI built with React, TypeScript, and ShadCN UI components
- Secure authentication with Google OAuth
- Dashboard with channel statistics and performance metrics
- Video and shorts galleries with filtering and search capabilities
- Detailed video analytics views
- Comprehensive comment management system
- Spam detection visualization
- Blacklisted words management interface

## Tech Stack

- **Framework**: React 19 with TypeScript
- **Build Tool**: Vite
- **UI Components**: ShadCN UI (Radix UI + Tailwind CSS)
- **Styling**: TailwindCSS with custom theming
- **State Management**: Custom store using React hooks
- **Routing**: React Router v7
- **Form Handling**: React Hook Form
- **Date Handling**: date-fns
- **Icons**: Lucide React

## Project Structure

```
client/
├── public/               # Static assets
├── src/
│   ├── assets/           # Images, fonts, etc.
│   ├── components/       # Reusable UI components
│   │   ├── dashboard/    # Dashboard-specific components
│   │   ├── ui/           # Generic UI components
│   │   │   └── layout/   # Layout components
│   │   └── video/        # Video-related components
│   ├── hooks/            # Custom React hooks
│   ├── lib/              # Utilities and helpers
│   ├── pages/            # Page components
│   ├── store/            # State management
│   └── types/            # TypeScript type definitions
└── dist/                 # Production build output
```

## Key Components

### Authentication Flow
- Secure Google OAuth implementation
- JWT token management
- Protected routes
- Automatic token refresh

### Dashboard
- Channel statistics overview
- Performance metrics visualization
- Recent activity summary
- Quick access to videos and comments

### Video Management
- Video gallery with thumbnail previews
- Filtering and search capabilities
- Detailed video statistics
- Shorts-specific views

### Comment Moderation
- View all comments for a video
- Add, edit, and delete comments
- Reply to comments
- Report inappropriate content
- Moderate comments (approve/reject)
- Spam detection visualization with reasons

### Blacklist Management
- View all blacklisted words/phrases
- Add new terms to blacklist
- Edit existing blacklisted terms
- Remove terms from blacklist

## Getting Started

### Prerequisites
- Node.js 18+ and npm/yarn
- Backend server running (see server documentation)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/rusman-plat-d/pemburu-komen-judol.git
   cd pemburu-komen-judol/client
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```
   The application will be available at `http://localhost:5173`

### Building for Production

1. Create a production build:
   ```bash
   npm run build
   ```

2. Copy the build to the server directories:
   ```bash
   npm run cp-build
   ```
   This copies the build to the necessary server directories for deployment.

3. Preview the production build locally:
   ```bash
   npm run serve
   ```

## Configuration

The application can be configured via environment variables:

```
VITE_API_URL=http://localhost:8080/api
```

For production deployment, update the `.env.production` file with the appropriate API URL.

## UI Components

The application uses the ShadCN UI component library, which provides:

- Accessible UI components based on Radix UI primitives
- Customizable with Tailwind CSS
- Dark/light mode support
- Responsive design

Key UI components include:
- Modals and dialogs
- Form elements
- Navigation components
- Cards and containers
- Pagination controls
- Data tables

## State Management

State management is implemented using custom React hooks and context. Key stores include:

- `authStore`: Manages authentication state and user information
- `videoStore`: Handles video data and filtering
- `commentStore`: Manages comment data and actions
- `blacklistStore`: Handles blacklisted word management

## Integration with Backend

The frontend communicates with the Go backend via RESTful API endpoints. The API client is located in the `lib/api.ts` file and includes methods for:

- Authentication
- Video retrieval
- Comment management
- Blacklist management
- Channel statistics

## License

MIT
