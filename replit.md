# Overview

μ.a² is a real-time financial news tracking application that monitors high-impact cryptocurrency and forex news with AI-powered sentiment analysis. The system aggregates news from multiple sources (News API, Twitter), analyzes sentiment and impact levels, and delivers instant alerts via email and browser notifications. It's designed as a comprehensive financial intelligence platform for tracking market-moving events.

## Recent Updates (Aug 11, 2025)
- Added EmailJS integration for easier email notifications without app passwords
- Implemented theme toggle with custom μ.a² logos (dark/light mode switching)
- Enhanced email notification system with dual providers (EmailJS + Gmail SMTP fallback)
- Updated UI with mathematical design theme and equation overlays

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **React SPA**: Single-page application built with React and TypeScript
- **State Management**: TanStack Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **UI Framework**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design system and dark theme
- **Build Tool**: Vite for fast development and optimized builds

## Backend Architecture
- **Express.js Server**: RESTful API server with TypeScript
- **Storage Layer**: Abstracted storage interface with in-memory implementation (designed for easy PostgreSQL migration)
- **Service Layer**: Modular services for news aggregation, sentiment analysis, email notifications, and scheduling
- **Scheduler**: Cron-based background job system for periodic news scanning

## Data Management
- **Schema**: Drizzle ORM with PostgreSQL schema definitions
- **Database**: Currently using in-memory storage with PostgreSQL schema ready for deployment
- **Data Models**: Alerts (news items with sentiment analysis) and Settings (user preferences and configuration)

## Core Services
- **News Service**: Integrates with News API to fetch financial news articles
- **Twitter Service**: Monitors specific Twitter accounts (Trump tweets) for market-relevant content
- **Sentiment Service**: Rule-based sentiment analysis engine that classifies content as bullish/bearish/neutral
- **Email Service**: Nodemailer integration for email alert delivery
- **Scheduler Service**: Manages periodic scanning and alert processing

## Notification System
- **Multi-channel Alerts**: Browser notifications and email notifications
- **Real-time Updates**: WebSocket-like behavior through polling with TanStack Query
- **Impact Classification**: High/medium/low impact scoring for prioritizing alerts
- **Asset Filtering**: Configurable asset-specific notifications (USD, BTC, ETH, etc.)

## Security & Configuration
- **Environment-based Config**: API keys and credentials managed through environment variables
- **Input Validation**: Zod schema validation for API requests
- **Error Handling**: Comprehensive error boundaries and API error handling

# External Dependencies

## APIs and Services
- **News API**: Primary source for financial news articles and market updates
- **Twitter API v2**: Monitors specific Twitter accounts for market-relevant tweets
- **Nodemailer with Gmail**: Email delivery service for alert notifications

## Database
- **PostgreSQL**: Production database (schema defined, currently using in-memory storage)
- **Neon Database**: Serverless PostgreSQL provider for cloud deployment

## Frontend Libraries
- **Radix UI**: Accessible UI component primitives
- **TanStack Query**: Server state management and caching
- **Tailwind CSS**: Utility-first CSS framework
- **Wouter**: Lightweight client-side routing
- **date-fns**: Date manipulation and formatting

## Backend Libraries
- **Drizzle ORM**: Type-safe database ORM with PostgreSQL support
- **node-cron**: Cron job scheduling for background tasks
- **axios**: HTTP client for external API requests
- **zod**: Runtime type validation and schema definition

## Development Tools
- **TypeScript**: Type safety across the entire stack
- **Vite**: Fast build tool and development server
- **ESBuild**: Fast JavaScript bundler for production builds