# 🏥 MediBook - Online Doctor Appointment Booking System

A full-stack Next.js 14 application for online doctor appointment booking with role-based dashboards, authentication, and automated email notifications.

## ✨ Features

### For Patients
- Browse and search verified doctors by specialty
- Book appointments with a 4-step guided flow
- Select date/time from available slots
- Choose In-Person or Video consultation
- View, manage & cancel appointments
- Receive email confirmations and reminders
- Manage personal & medical profile

### For Doctors
- Dashboard with today's schedule overview
- Manage all appointments (confirm, complete, cancel, mark no-show)
- Add doctor notes / prescriptions per appointment
- Set weekly availability schedule with custom slot durations
- Edit professional profile (bio, qualifications, fee, clinic info)

### For Admins
- Full platform overview with stats
- Manage doctors (activate/deactivate)
- View all patients and appointments
- Platform settings

### Core Features
- 🔐 Secure authentication with NextAuth v5 (credentials)
- 📧 Automated email confirmations & doctor notifications
- 📅 Dynamic time slot generation with conflict detection
- 📱 Fully responsive design
- 🎨 Beautiful UI with smooth animations
- 🗄️ PostgreSQL database with Prisma ORM

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL database (local or cloud)
- npm or yarn

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Environment Variables
```bash
cp .env.example .env
```

Edit `.env` with your values:
```env
# Required: PostgreSQL connection string
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/medibook"

# Required: Random secret (generate with: openssl rand -base64 32)
NEXTAUTH_SECRET="your-secret-here"
NEXTAUTH_URL="http://localhost:3000"

# Optional: Email (Gmail SMTP example)
EMAIL_SERVER_HOST="smtp.gmail.com"
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER="your-gmail@gmail.com"
EMAIL_SERVER_PASSWORD="your-app-password"
EMAIL_FROM="MediBook <noreply@medibook.com>"
```

### 3. Set Up Database
```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Seed with sample data
npm run db:seed
```

### 4. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🔑 Demo Login Credentials

After seeding, use these accounts:

| Role    | Email                      | Password    |
|---------|----------------------------|-------------|
| Admin   | admin@medibook.com         | admin123    |
| Doctor  | dr.sharma@medibook.com     | doctor123   |
| Doctor  | dr.patel@medibook.com      | doctor123   |
| Patient | ram@example.com            | patient123  |

---

## 📁 Project Structure

```
medibook/
├── app/
│   ├── page.tsx                    # Landing page
│   ├── about/                      # About page
│   ├── auth/
│   │   ├── signin/                 # Sign in page
│   │   ├── signup/                 # Register page
│   │   └── error/                  # Auth error page
│   ├── booking/                    # Appointment booking flow
│   ├── doctors/
│   │   ├── page.tsx                # Doctor listing
│   │   └── [id]/page.tsx           # Doctor profile
│   ├── patient/                    # Patient dashboard
│   │   ├── page.tsx                # Dashboard home
│   │   ├── appointments/           # Appointments list
│   │   └── profile/                # Profile edit
│   ├── doctor/                     # Doctor dashboard
│   │   ├── page.tsx                # Dashboard home
│   │   ├── appointments/           # Appointment management
│   │   ├── schedule/               # Schedule management
│   │   └── profile/                # Profile edit
│   ├── admin/                      # Admin dashboard
│   │   ├── page.tsx                # Dashboard home
│   │   ├── appointments/           # All appointments
│   │   ├── doctors/                # Doctor management
│   │   ├── patients/               # Patient list
│   │   └── settings/               # Platform settings
│   └── api/
│       ├── auth/
│       │   ├── [...nextauth]/      # NextAuth handler
│       │   └── register/           # User registration
│       ├── appointments/           # Appointment CRUD
│       ├── doctors/                # Doctors API
│       ├── users/profile/          # Profile update
│       ├── doctor/schedule/        # Schedule management
│       └── admin/doctors/[id]/     # Admin doctor control
├── components/
│   ├── layout/
│   │   ├── navbar.tsx
│   │   ├── footer.tsx
│   │   ├── patient-sidebar.tsx
│   │   ├── doctor-sidebar.tsx
│   │   └── admin-sidebar.tsx
│   ├── ui/
│   │   ├── doctor-card.tsx
│   │   ├── doctors-filter.tsx
│   │   └── toaster.tsx
│   ├── forms/
│   │   └── booking-form.tsx        # 4-step booking wizard
│   └── providers/
│       └── auth-provider.tsx
├── lib/
│   ├── prisma.ts                   # Prisma client singleton
│   ├── email.ts                    # Nodemailer email service
│   └── utils.ts                    # Utility functions
├── prisma/
│   ├── schema.prisma               # Database schema
│   └── seed.ts                     # Seed data
├── types/
│   └── next-auth.d.ts              # NextAuth type extensions
├── auth.ts                         # NextAuth configuration
├── middleware.ts                   # Route protection
└── .env.example                    # Environment template
```

---

## 🗄️ Database Schema

The database uses PostgreSQL with the following main models:

- **User** - Base authentication (email, password, role)
- **Doctor** - Professional profile (specialty, schedule, fees)
- **Patient** - Patient profile (medical history, demographics)
- **Appointment** - Booking records with status tracking
- **Schedule** - Doctor availability (day, time range, slot duration)
- **Notification** - Email/SMS notification logs
- **Review** - Patient reviews for doctors

---

## 🌐 Deployment

### Option 1: Vercel (Recommended)
1. Push to GitHub
2. Import to Vercel
3. Add environment variables
4. Deploy

### Option 2: Railway
1. Create PostgreSQL on Railway
2. Deploy the Next.js app
3. Set environment variables

### Option 3: Self-hosted (VPS)
```bash
npm run build
npm start
```

---

## 🔧 Email Setup (Gmail)

1. Enable 2-Factor Authentication on your Gmail account
2. Go to Google Account → Security → App Passwords
3. Create an App Password for "Mail"
4. Use that 16-character password as `EMAIL_SERVER_PASSWORD`

---

## 📧 Notifications

The system sends emails for:
- **Appointment Confirmation** → Patient receives full details
- **Doctor Notification** → Doctor gets notified of new booking
- **Appointment Reminder** → (Implement with a cron job for 24h before)

For SMS notifications (future), integrate:
- Twilio
- Sparrow SMS (Nepal)
- Viber API

---

## 🛡️ Security Features

- Password hashing with bcrypt (12 rounds)
- JWT session tokens (7-day expiry)
- Role-based route protection via middleware
- Server-side authorization on all API routes
- Input validation on forms

---

## 🎨 Tech Stack

| Technology | Purpose |
|------------|---------|
| Next.js 14 | Full-stack React framework |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| Prisma ORM | Database access |
| PostgreSQL | Primary database |
| NextAuth v5 | Authentication |
| Nodemailer | Email sending |
| Lucide React | Icons |
| date-fns | Date formatting |

---

## 🚧 Future Enhancements (Full Feature Version)

- [ ] SMS notifications (Twilio/Sparrow)
- [ ] WhatsApp notifications
- [ ] Video consultation integration (Zoom/Daily.co)
- [ ] Online payment (eSewa/Khalti for Nepal)
- [ ] Patient reviews & ratings
- [ ] Doctor availability calendar view
- [ ] Prescription PDF generation
- [ ] Multi-language support (Nepali)
- [ ] Mobile app (React Native)

---

## 👨‍💻 Developer

Built for the MediBook project by Bishowroop Karki.

Contact: ccabishowroopkarki@gmail.com | 9814358531
