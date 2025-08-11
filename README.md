# μ.a² - Financial Intelligence Platform

A real-time financial news tracking application that monitors high-impact cryptocurrency and forex news with AI-powered sentiment analysis. The system aggregates news from News API, analyzes sentiment and impact levels, and delivers instant alerts via email and browser notifications.

![μ.a² Dashboard](https://via.placeholder.com/800x400/1a1a1a/00ff88?text=μ.a²+Financial+Intelligence)

## Features

- 📈 **Real-time News Monitoring** - Tracks high-impact financial news from News API
- 🧠 **AI Sentiment Analysis** - Classifies market impact as bullish/bearish/neutral
- 📧 **Dual Email System** - EmailJS (no passwords) + Gmail SMTP fallback
- 🎨 **Mathematical Theme** - Custom μ.a² branding with light/dark mode
- 🔔 **Multi-channel Alerts** - Browser notifications and email alerts
- 💰 **Asset Filtering** - Configurable notifications for USD, BTC, ETH markets
- ⚡ **Real-time Updates** - Live dashboard with WebSocket-like polling

## Tech Stack

### Frontend
- React 18 + TypeScript
- TailwindCSS + shadcn/ui components
- TanStack Query for state management
- Wouter for routing
- Framer Motion for animations

### Backend
- Node.js + Express + TypeScript
- Drizzle ORM with PostgreSQL schema
- In-memory storage (ready for PostgreSQL)
- Cron-based background jobs
- RESTful API design

### External Services
- **News API** - Financial news aggregation
- **EmailJS** - Email notifications (no app passwords)
- **Neon Database** - PostgreSQL hosting (ready for deployment)

## Quick Start

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/mu-a2-financial-intelligence.git
cd mu-a2-financial-intelligence
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup
Create a `.env` file with the following variables:

```env
# Required for news monitoring
NEWS_API_KEY=your_news_api_key_here

# EmailJS Configuration (Recommended)
EMAILJS_SERVICE_ID=your_service_id
EMAILJS_TEMPLATE_ID=your_template_id
EMAILJS_PUBLIC_KEY=your_public_key
EMAILJS_PRIVATE_KEY=your_private_key

# Optional: PostgreSQL Database
DATABASE_URL=postgresql://username:password@hostname:port/database
```

### 4. Run the Application
```bash
npm run dev
```

The application will be available at `http://localhost:5000`

## Configuration

### EmailJS Setup (Recommended)
1. Create a free account at [EmailJS.com](https://www.emailjs.com/)
2. Set up an email service (Gmail, Outlook, etc.)
3. Create an email template with these variables:
   - `{{to_email}}` - Recipient email
   - `{{subject}}` - Email subject
   - `{{alert_title}}` - News title
   - `{{alert_content}}` - News content
   - `{{sentiment_emoji}}` - 📈📉📊
   - `{{impact_badge}}` - Impact level
   - `{{assets}}` - USD, BTC, ETH
   - `{{timestamp}}` - When it happened

### News API Setup
1. Get a free API key from [NewsAPI.org](https://newsapi.org/)
2. Add it to your environment variables as `NEWS_API_KEY`

### Gmail SMTP (Fallback)
If EmailJS isn't configured, the system falls back to Gmail SMTP:
1. Enable 2-factor authentication on your Gmail account
2. Generate an app password for the application
3. Use your email and app password in the dashboard

## Usage

1. **Configure Email** - Add your email address in the dashboard
2. **Test Notifications** - Use the "Test Email Configuration" button
3. **Enable Assets** - Toggle notifications for USD, BTC, ETH markets
4. **Monitor Alerts** - View real-time alerts in the dashboard
5. **Force Scan** - Manually trigger news scanning

## Project Structure

```
├── client/src/          # React frontend
│   ├── components/      # UI components
│   ├── pages/          # Application pages
│   ├── hooks/          # Custom React hooks
│   └── lib/            # Utilities and API client
├── server/             # Express backend
│   ├── services/       # Business logic services
│   ├── routes.ts       # API endpoints
│   └── storage.ts      # Data persistence layer
├── shared/             # Shared types and schemas
└── attached_assets/    # Logo and image assets
```

## API Endpoints

- `GET /api/alerts/:limit` - Get recent alerts
- `GET /api/settings` - Get user settings
- `PUT /api/settings` - Update user settings
- `GET /api/status` - Get system status
- `GET /api/stats` - Get alert statistics
- `POST /api/test-email` - Test email configuration
- `POST /api/force-scan` - Trigger manual news scan

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Deployment

### Replit Deployment
1. Click the "Deploy" button in your Replit workspace
2. Configure your secrets in the Replit Secrets panel
3. Your app will be live at `your-repl-name.replit.app`

### Manual Deployment
The application is ready for deployment on any Node.js hosting platform:
- Vercel
- Netlify
- Railway
- Heroku
- Digital Ocean

## Support

For issues and questions:
- Open an issue on GitHub
- Check the documentation in `replit.md`
- Review the troubleshooting section below

## Troubleshooting

**Email notifications not working?**
- Check EmailJS configuration in Replit Secrets
- Verify email template variables match the documentation
- Test with Gmail SMTP as fallback

**No news alerts appearing?**
- Verify NEWS_API_KEY is correctly set
- Check API quota limits on NewsAPI.org
- Review console logs for API errors

**Application won't start?**
- Ensure all required dependencies are installed
- Check Node.js version compatibility (16+)
- Review environment variable configuration

---

Built with ❤️ using modern web technologies