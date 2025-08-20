# Bundle Tracker

## Overview

Bundle Tracker is a full-stack web application that aggregates and displays game bundle deals from various platforms (Humble Bundle, Fanatical). The application provides a modern, responsive interface for users to browse, search, and filter gaming deals with features like real-time updates, advanced filtering, and detailed deal information.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for development
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens and CSS variables
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **Build Tool**: Vite with custom configuration for development and production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with JSON responses
- **Data Fetching**: Axios for HTTP requests and Cheerio for web scraping
- **Scheduling**: node-cron for automated deal updates every 30 minutes
- **Error Handling**: Centralized error middleware with structured error responses

### Data Storage Architecture
- **Database**: PostgreSQL with Neon serverless hosting
- **ORM**: Drizzle ORM with TypeScript-first schema definitions
- **Migration Management**: Drizzle Kit for schema migrations
- **Data Models**: Deals and Users tables with JSONB support for flexible data
- **Storage Interface**: Abstract storage interface with in-memory fallback for development

### Authentication & Session Management
- **Session Storage**: PostgreSQL-based sessions using connect-pg-simple
- **User Management**: Username/password authentication with hashed passwords
- **Authorization**: Session-based authentication middleware

### Data Pipeline Architecture
- **Bundle Tracking Service**: Automated web scraping service for deal aggregation
- **Platform Integration**: Modular scrapers for Humble Bundle and Fanatical APIs
- **Data Normalization**: Consistent deal structure across different platforms
- **Real-time Updates**: Scheduled background tasks for fresh deal data

## External Dependencies

### Database & Hosting
- **Neon Database**: Serverless PostgreSQL database hosting
- **Replit**: Development and deployment platform with integrated tooling

### UI & Component Libraries
- **shadcn/ui**: Pre-built React components with Tailwind CSS
- **Radix UI**: Accessible component primitives for complex UI elements
- **Lucide React**: Icon library for consistent iconography
- **React Icons**: Additional icon sets including platform-specific icons

### Development Tools
- **TypeScript**: Type safety across frontend and backend
- **ESBuild**: Fast bundling for production builds
- **PostCSS**: CSS processing with Tailwind CSS integration
- **Vite Plugins**: Runtime error overlay and development enhancements

### External APIs & Services
- **Humble Bundle API**: Official mobile app API for bundle data
- **Web Scraping Targets**: Fanatical and other gaming deal platforms
- **CORS Handling**: Cross-origin request management for external APIs

### Production Dependencies
- **Date-fns**: Date manipulation and formatting utilities
- **Zod**: Runtime type validation for API schemas
- **Class Variance Authority**: Type-safe component variant management
- **CLSX/Tailwind Merge**: Conditional CSS class composition