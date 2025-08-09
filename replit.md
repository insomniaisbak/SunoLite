# Overview

Baby Suno is an AI-powered music generation web application that allows users to create custom music tracks by describing what they imagine. Users can input text prompts like "sad cowboy guitar" or "upbeat electronic dance" and the application generates corresponding audio tracks using AI music generation technology. The application features a simple, user-friendly interface with big buttons and minimal complexity, focusing on the core workflow of "Type → Click → Hear music."

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens and CSS variables
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API endpoints for music generation and track management
- **Development**: Hot module replacement with Vite integration for seamless development experience

## Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Storage Implementation**: DatabaseStorage class using Drizzle ORM for all CRUD operations

### Recent Changes (January 2025)
- Migrated from in-memory storage (MemStorage) to persistent PostgreSQL database (DatabaseStorage)
- All track data now persists across application restarts
- Database tables created and synchronized using `npm run db:push`
- **AI Music Generation Enhancements (January 10, 2025)**:
  - Upgraded to MusicGen Melody model with optimized parameters for Suno-quality output
  - Increased track duration from 12 to 30 seconds
  - Added Simple/Custom mode toggle for different user experience levels
  - Implemented style tags system for genre and mood selection
  - Added advanced options with song title input
  - Enhanced prompt processing with automatic quality improvements
  - Added lyrics section (disabled - MusicGen only supports instrumental music)
  - Extended generation timeout to accommodate higher quality processing

## Database Schema
- **Tracks Table**: Stores music generation requests with fields for ID, prompt, audio URL, duration, and status
- **Status Tracking**: Tracks generation progress (pending, completed, failed)
- **Audio Storage**: URLs to generated audio files

## API Structure
- `POST /api/generate-music`: Initiates music generation from text prompts
- `GET /api/track/:id`: Retrieves track status and metadata
- Background processing for async music generation

## External Dependencies

### Third-Party Services
- **Replicate API**: Primary music generation service using MusicGen model for AI-powered music creation
- **Neon Database**: Serverless PostgreSQL hosting for production data storage

### Development Tools
- **Replit**: Development environment with built-in deployment capabilities
- **Vite Plugins**: Runtime error overlay and cartographer for enhanced development experience

### UI Component Libraries
- **Radix UI**: Comprehensive set of low-level UI primitives for accessibility and customization
- **shadcn/ui**: Pre-built component library with consistent design system
- **Lucide React**: Icon library for consistent iconography

### Utility Libraries
- **TanStack Query**: Server state management with caching, background updates, and optimistic updates
- **Zod**: Runtime type validation for API requests and responses
- **date-fns**: Date manipulation utilities
- **clsx & tailwind-merge**: Conditional CSS class management

The architecture prioritizes simplicity and developer experience while maintaining scalability for music generation workloads. The async processing pattern allows for non-blocking user interactions during potentially long-running AI generation tasks.