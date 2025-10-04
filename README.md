# CrewSelect - Automated Internship Screening Platform

A production-ready, modern web application for automated 4-phase internship screening with AI-powered assessment tools.

## 🚀 Features

### Phase 1: Public Application Form
- Clean, modern glassmorphism UI with TailwindCSS
- Comprehensive form validation with Zod
- Real-time form validation and error handling
- Automatic candidate ID generation
- Transactional email notifications

### Phase 2: Informal CV Form ✅
- Skills and achievements collection
- Dedication level assessment with interactive slider
- Weekend availability tracking
- Eligibility engine with rule-based evaluation
- Automatic candidate filtering based on criteria

### Phase 3: AI-Powered Quiz ✅
- OpenAI GPT-4 generated multiple choice questions
- 5-hour availability window with expiration tracking
- 60-second timer per question with auto-advance
- Real-time auto-save functionality
- 70% passing score with automatic candidate management
- Beautiful quiz interface with progress tracking

### Phase 4: Video Submission ✅
- Google Drive/YouTube/Vimeo/Dropbox URL validation
- AI-powered video script analysis with OpenAI GPT-4
- Comprehensive video analysis including communication skills and personality insights
- Admin review interface with approve/reject workflow
- Final interview invitation system

### Admin Dashboard ✅
- Comprehensive candidate management across all phases
- Eligibility rule builder with AI suggestions
- OpenAI-powered quiz question generator
- Video review interface with AI analysis display
- Approve/reject workflow with automatic email notifications
- Real-time analytics and statistics
- Bulk candidate evaluation
- Email template management

## 🛠 Tech Stack

- **Frontend**: Next.js 14, React, TypeScript
- **Styling**: TailwindCSS, shadcn/ui components
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: JWT tokens for secure phase links
- **Email**: Nodemailer with SMTP support
- **AI**: OpenAI API integration
- **Deployment**: Vercel-ready configuration

## 📋 Prerequisites

- Node.js 18+ 
- PostgreSQL database
- SMTP email service (Gmail, SendGrid, etc.)
- OpenAI API key (for later phases)

## 🔧 Installation

### Quick Setup (Recommended)

**For Windows:**
```bash
git clone <repository-url>
cd crewselect
scripts\setup.bat
```

**For macOS/Linux:**
```bash
git clone <repository-url>
cd crewselect
chmod +x scripts/setup.sh
./scripts/setup.sh
```

### Manual Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd crewselect
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env.local
   ```
   
   Fill in your environment variables in `.env.local`:
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/crewselect"
   JWT_SECRET="your-super-secret-jwt-key-here"
   SMTP_HOST="smtp.gmail.com"
   SMTP_PORT="587"
   SMTP_USER="your-email@gmail.com"
   SMTP_PASS="your-app-password"
   NEXT_PUBLIC_APP_URL="http://localhost:3000"
   OPENAI_API_KEY="your-openai-api-key"
   ADMIN_SECRET="your-admin-secret-key"
   ```

4. **Set up the database**
   ```bash
   # Generate migration files
   npm run db:generate
   
   # Run migrations
   npm run db:migrate
   
   # Seed with sample data (optional)
   npm run db:seed
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   - Main application: [http://localhost:3000](http://localhost:3000)
   - Admin dashboard: [http://localhost:3000/admin](http://localhost:3000/admin)

## 📁 Project Structure

```
crewselect/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   │   └── phase1/        # Phase 1 submission endpoint
│   ├── globals.css        # Global styles with glassmorphism
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Homepage with Phase 1 form
├── components/            # React components
│   ├── ui/                # shadcn/ui components
│   └── Phase1Form.tsx     # Phase 1 form component
├── lib/                   # Utility libraries
│   ├── db/                # Database configuration
│   ├── auth.ts            # JWT token utilities
│   ├── email.ts           # Email service
│   ├── validations.ts     # Zod validation schemas
│   └── utils.ts           # General utilities
├── scripts/               # Database scripts
│   └── seed.ts            # Database seeding script
├── drizzle/               # Database migrations
└── README.md
```

## 🎨 UI/UX Features

- **Glassmorphism Design**: Modern, translucent glass-like interface
- **Responsive Layout**: Mobile-first design that works on all devices
- **Animated Gradients**: Dynamic background animations
- **Form Validation**: Real-time validation with helpful error messages
- **Loading States**: Smooth loading indicators and transitions
- **Accessibility**: WCAG compliant with proper ARIA labels

## 🔐 Security Features

- **Input Validation**: Comprehensive validation using Zod schemas
- **SQL Injection Protection**: Parameterized queries with Drizzle ORM
- **JWT Tokens**: Secure, time-limited access tokens for each phase
- **HTTPS Ready**: Production-ready security configurations
- **Data Privacy**: GDPR-compliant data handling and deletion

## 📧 Email System

The application includes a comprehensive email system with:
- **Transactional Emails**: Automated emails for each phase
- **Beautiful Templates**: HTML emails with responsive design
- **SMTP Integration**: Works with Gmail, SendGrid, and other providers
- **Error Handling**: Graceful handling of email delivery failures

## 🗄 Database Schema

### Core Tables
- `candidates`: Stores all candidate information across phases
- `eligibility_rules`: Admin-defined eligibility criteria
- `quiz_questions`: Generated quiz questions and answers
- `quiz_sessions`: Individual quiz attempts and scores
- `email_templates`: Configurable email templates

### Key Features
- **Audit Trail**: Created/updated timestamps on all records
- **Soft Deletes**: Mark candidates as inactive instead of deleting
- **JSON Fields**: Flexible storage for dynamic data
- **Relationships**: Proper foreign key relationships

## 🚀 Deployment

### Vercel Deployment
1. Connect your GitHub repository to Vercel
2. Add environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Environment Variables for Production
```env
DATABASE_URL="postgresql://user:pass@host:5432/db"
JWT_SECRET="production-secret-key"
SMTP_HOST="smtp.sendgrid.net"
SMTP_PORT="587"
SMTP_USER="apikey"
SMTP_PASS="your-sendgrid-api-key"
NEXT_PUBLIC_APP_URL="https://your-domain.com"
OPENAI_API_KEY="your-openai-key"
```

## 🧪 Testing

### Manual Testing
1. **Phase 1 Form**: Submit applications with various data
2. **Email Delivery**: Verify emails are sent and received
3. **Database**: Check data is properly stored
4. **Validation**: Test form validation with invalid data

### Sample Data
Run the seed script to create test candidates:
```bash
npm run db:seed
```

This creates:
- 2 sample candidates with different phases
- 2 eligibility rules
- 4 email templates

## 📈 Performance

- **Optimized Images**: Next.js Image component with lazy loading
- **Code Splitting**: Automatic code splitting by Next.js
- **Database Indexing**: Proper indexes on frequently queried fields
- **Caching**: Built-in Next.js caching mechanisms

## 🔮 Roadmap

### Phase 2 (Next)
- [ ] Informal CV form implementation
- [ ] Eligibility engine with rule evaluation
- [ ] Admin dashboard for candidate management

### Phase 3 (Future)
- [ ] OpenAI integration for quiz generation
- [ ] Real-time quiz with timers
- [ ] Auto-save functionality
- [ ] Scoring system

### Phase 4 (Future)
- [ ] Video submission system
- [ ] AI video analysis
- [ ] Admin approval workflow

### Additional Features
- [ ] Analytics dashboard
- [ ] Bulk candidate management
- [ ] Advanced reporting
- [ ] Integration with HR systems

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/your-repo/issues) page
2. Create a new issue with detailed information
3. Contact the development team

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) for the amazing React framework
- [TailwindCSS](https://tailwindcss.com/) for utility-first CSS
- [shadcn/ui](https://ui.shadcn.com/) for beautiful UI components
- [Drizzle ORM](https://orm.drizzle.team/) for type-safe database queries
- [OpenAI](https://openai.com/) for AI-powered features

---

**Built with ❤️ for modern recruitment processes**
