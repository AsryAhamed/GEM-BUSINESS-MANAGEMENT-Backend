# Gem Business Management System

A complete, production-ready web application for managing a single gem business. Built with React, Node.js, Express, and Supabase.

## Features

- 💎 **Gem Inventory Management** - Add, edit, delete gems with images and detailed specifications
- 👥 **Customer Management** - Maintain customer database with contact information
- 💰 **Sales & Invoicing** - Create sales, generate PDF invoices, track transactions
- 📜 **Certificate Management** - Link and store gem authentication certificates
- 📊 **Dashboard Analytics** - View business statistics and recent activity
- 🌓 **Dark/Light Mode** - Toggle between themes with persistent preference
- 📱 **Mobile Responsive** - Fully optimized for mobile, tablet, and desktop
- 🔐 **Secure Authentication** - Single-user auth with Supabase

## Tech Stack

### Frontend
- React 18 + Vite
- Tailwind CSS
- React Router DOM
- Axios
- React Icons

### Backend
- Node.js + Express
- Supabase (PostgreSQL, Auth, Storage)
- PDFKit (for invoice generation)

## Prerequisites

- Node.js 16+ installed
- Supabase account (free tier works)
- Git

## Installation

### 1. Clone Repository
```bash
git clone <repository-url>
cd gem-business-management
```

### 2. Setup Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project
2. In SQL Editor, run the schema from `database/schema.sql`
3. Create storage buckets:
   - Go to Storage → Create bucket: `gem-images` (public)
   - Create bucket: `certificates` (public)
4. Copy your project URL and keys from Settings → API

### 3. Backend Setup
```bash
cd server
npm install
```

Create `.env` file in `server/` directory:
```env
PORT=5000
NODE_ENV=development

SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

CLIENT_URL=http://localhost:5173
```

### 4. Frontend Setup
```bash
cd ../client
npm install
```

Create `.env` file in `client/` directory:
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_API_URL=http://localhost:5000/api
```

### 5. Create First User

In Supabase Dashboard:
1. Go to Authentication → Users
2. Click "Add user" → "Create new user"
3. Enter email and password
4. User is ready to login

## Running the Application

### Development Mode

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd client
npm run dev
```

Application will be available at:
- Frontend: http://localhost:5173
- Backend: http://localhost:5000

### Production Build

**Backend:**
```bash
cd server
npm start
```

**Frontend:**
```bash
cd client
npm run build
npm run preview
```

## Usage Guide

### Login
- Use the email and password you created in Supabase Auth

### Adding Gems
1. Navigate to "Gems" page
2. Click "Add Gem"
3. Fill in gem details (name, type, weight, prices, etc.)
4. Upload gem image (optional)
5. Click "Add Gem"

### Managing Customers
1. Navigate to "Customers" page
2. Click "Add Customer"
3. Enter customer information
4. Save

### Creating Sales
1. Navigate to "Sales" page
2. Click "New Sale"
3. Select customer
4. Add gems to sale
5. Set currency and tax (optional)
6. Create sale
7. View/Download invoice

### Adding Certificates
1. Navigate to "Certificates" page
2. Click "Add Certificate"
3. Select gem
4. Enter certificate authority and number
5. Upload certificate file (optional)
6. Save

## Project Structure
```
gem-business-management/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── layouts/       # Layout components
│   │   ├── context/       # React context
│   │   ├── services/      # API services
│   │   └── utils/         # Utility functions
│   └── package.json
├── server/                # Express backend
│   ├── controllers/       # Route controllers
│   ├── routes/           # API routes
│   ├── middleware/       # Custom middleware
│   ├── config/           # Configuration
│   └── package.json
└── database/             # Database schema
    └── schema.sql
```

## Features in Detail

### Dashboard
- Total gems count
- Available vs sold gems
- Total stock value
- Total profit
- Recent gems and sales

### Gem Management
- Complete CRUD operations
- Image upload support
- Advanced filtering (type, status)
- Search functionality
- Detailed gem specifications

### Customer Management
- Customer database
- Contact information
- Notes and history
- Search functionality

### Sales & Invoicing
- Multi-gem sales
- Currency support (LKR/USD)
- Tax calculation
- Invoice generation
- PDF download/print
- Automatic gem status update

### Certificate Management
- Link certificates to gems
- Multiple authority support
- File upload (PDF/images)
- Issue date tracking

## Customization

### Adding New Gem Types
Edit `client/src/utils/constants.js` → `GEM_TYPES` array

### Adding Countries
Edit `client/src/utils/constants.js` → `COUNTRIES` array

### Changing Colors
Edit `client/tailwind.config.js` → theme colors

## Troubleshooting

**Problem: Can't connect to Supabase**
- Check `.env` files have correct URLs and keys
- Verify Supabase project is active

**Problem: Images not uploading**
- Check storage buckets are created and public
- Verify RLS policies are correct

**Problem: Can't create sales**
- Ensure you have available gems
- Ensure you have customers created

## Support

For issues or questions, please check:
1. Supabase documentation: https://supabase.com/docs
2. React documentation: https://react.dev
3. Express documentation: https://expressjs.com

## License

MIT License - feel free to use for personal or commercial projects.

## Credits

Built with modern web technologies for luxury gem business management.