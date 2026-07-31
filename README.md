# 🎬 Movie Hub - Frontend

A beautiful, modern movie library application with multi-language support (English/Arabic), PWA capabilities, and a powerful download link feature.

## ✨ Features

- **🎥 Movie Library** - Browse and manage your movie collection
- **🔐 User Authentication** - JWT-based auth with admin roles
- **🌍 Multi-language Support** - English (default) and Arabic with RTL support
- **📱 PWA Ready** - Install as a mobile/desktop app
- **⬇️ Download Links** - Beautiful UI for direct download links
- **🎨 Modern UI** - Stunning dark theme with smooth animations
- **📊 Admin Dashboard** - Manage movies, extract download links

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Backend API running (see `../BE/README.md`)

### Installation

```bash
# Navigate to FE folder
cd FE

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Update VITE_API_URL in .env with your backend URL

# Start development server
npm run dev
```

### Environment Variables

Create a `.env` file with:

```env
# For local development
VITE_API_URL=http://localhost:8000

# For production
VITE_API_URL=https://movies-download-api-production.up.railway.app
```

## 🛠️ Tech Stack

- **React 19** - UI Framework
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **React Router** - Navigation
- **PWA** - Progressive Web App support

## 📂 Project Structure

```
FE/
├── src/
│   ├── components/      # Reusable UI components
│   │   ├── MovieCard.jsx
│   │   ├── MovieForm.jsx
│   │   ├── MovieGrid.jsx
│   │   ├── SearchBar.jsx
│   │   ├── Modal.jsx
│   │   └── ...
│   ├── pages/          # Page components
│   │   ├── Home.jsx
│   │   ├── Movie.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Admin.jsx
│   │   └── ...
│   ├── hooks/          # Custom React hooks
│   │   ├── useAuth.jsx
│   │   ├── useMovies.js
│   │   └── usePWA.js
│   ├── i18n/           # Internationalization
│   │   ├── translations.js
│   │   ├── LanguageContext.jsx
│   │   └── index.js
│   ├── services/       # API services
│   │   └── api.js
│   ├── config/         # Configuration
│   │   └── api.js
│   └── utils/          # Helper functions
├── public/             # Static assets
├── .env.example
├── package.json
├── vite.config.js
└── README.md
```

## 🌐 Internationalization

The app supports English and Arabic languages with automatic RTL support:

```javascript
import { useLanguage } from "./i18n/LanguageContext";

function MyComponent() {
  const { t, language, toggleLanguage, isRTL } = useLanguage();

  return (
    <div dir={isRTL ? "rtl" : "ltr"}>
      <h1>{t("home.welcome")}</h1>
      <button onClick={toggleLanguage}>
        {language === "en" ? "العربية" : "English"}
      </button>
    </div>
  );
}
```

## 🔧 Available Scripts

```bash
# Development
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

## 📱 PWA Installation

The app can be installed as a PWA:

1. Open the app in a supported browser
2. Click the "Install" button when prompted
3. Or use browser's install option

## 🎬 Backend API

This frontend connects to the Movie Hub Backend API. See `../BE/README.md` for backend setup.

### Key Endpoints Used

- `POST /auth/login` - User login
- `POST /auth/register` - User registration
- `GET /movies` - List movies (paginated)
- `GET /movies/:id` - Get single movie
- `POST /movies` - Create movie (admin)
- `PUT /movies/:id` - Update movie (admin)
- `DELETE /movies/:id` - Delete movie (admin)
- `POST /movies/:id/extract` - Extract download links (admin)

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

The built files will be in the `dist/` folder, ready to deploy to any static hosting:

- Vercel
- Netlify
- GitHub Pages
- Any static file server

### Deploy to Vercel

```bash
npm i -g vercel
vercel
```

## 📄 License

MIT
