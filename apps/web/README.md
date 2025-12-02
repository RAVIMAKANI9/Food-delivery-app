# Web Next.js 14 Scaffold

A modern Next.js 14 application with React 18, TypeScript, Tailwind CSS, and comprehensive UI primitives for creative brief management.

## 🚀 Features

- **Next.js 14** with App Router
- **React 18** with TypeScript
- **Tailwind CSS** with custom design tokens
- **Framer Motion** for animations
- **Authentication** flow (login/signup)
- **Dashboard** with brief management
- **AI-powered** brief generation
- **Real-time streaming** support
- **Export** functionality (Markdown/JSON)
- **Responsive design** with mobile support

## 📁 Project Structure

```
apps/web/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Authentication routes
│   │   ├── login/
│   │   └── signup/
│   ├── (dashboard)/       # Protected dashboard routes
│   │   ├── briefs/
│   │   │   ├── page.tsx
│   │   │   ├── new/
│   │   │   └── [id]/
│   │   └── page.tsx
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx          # Landing page
├── components/            # Reusable UI components
│   ├── SectionAccordion.tsx
│   ├── StreamingStatus.tsx
│   ├── PlanBadge.tsx
│   └── ExportMenu.tsx
├── hooks/                # Custom React hooks
│   ├── useApi.ts
│   ├── useAuth.ts
│   └── useStreamingSource.ts
├── lib/                  # Utilities and API client
│   ├── api.ts
│   └── utils.ts
├── types/                # TypeScript type definitions
│   └── index.ts
└── public/               # Static assets
```

## 🎨 Design System

### Color Palette
- **Primary**: Blue (500-900 shades)
- **Secondary**: Gray (50-900 shades)  
- **Accent**: Pink (50-900 shades)

### Typography
- **Sans**: Inter (default)
- **Mono**: JetBrains Mono (for code)

### Animation Presets
- `fade-in`, `slide-up`, `slide-down`, `scale-in`, `pulse-slow`

## 🛠️ Development

### Prerequisites
- Node.js 18+
- npm or yarn

### Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Run development server**
   ```bash
   npm run dev
   ```

3. **Open browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript check

## 📱 Pages & Features

### Landing Page (`/`)
- Hero section with call-to-action
- Feature showcase
- Responsive design
- Smooth animations

### Authentication (`/login`, `/signup`)
- Form validation
- Social sign-in options
- Protected route handling
- Error states

### Dashboard (`/dashboard`)
- Overview with statistics
- Recent briefs list
- Quick actions
- Activity timeline

### Brief Management (`/dashboard/briefs`)
- List view with pagination
- Search and filtering
- Status badges
- Bulk actions

### Brief Composer (`/dashboard/briefs/new`, `/dashboard/briefs/[id]`)
- 12-section brief structure
- AI content generation
- Real-time streaming
- Progress tracking
- Export functionality

## 🔧 Configuration

### Tailwind CSS
Custom configuration in `tailwind.config.js` with:
- Extended color palette
- Custom animations
- Typography plugin
- Forms plugin

### TypeScript
Strict mode enabled with:
- Path aliases (`@/*`, `@/components/*`, etc.)
- Comprehensive type definitions
- API response types

### ESLint
Next.js configuration with custom rules:
- Disabled unused vars warning
- Disabled unescaped entities
- Console warnings

## 🚀 Deployment

### Environment Variables
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### Build Process
```bash
npm run build
npm run start
```

## 📊 API Integration

The app includes a comprehensive API client (`lib/api.ts`) that connects to the Express backend:

- Authentication endpoints
- Brief CRUD operations
- AI generation endpoints
- Analytics data
- Export functionality

## 🎯 Acceptance Criteria Met

✅ **Next.js 14** with App Router  
✅ **React 18** and TypeScript  
✅ **Tailwind CSS** with custom themes  
✅ **Framer Motion** animations  
✅ **Marketing landing** page  
✅ **Authentication** layout shell  
✅ **Dashboard** with briefs list  
✅ **12-section** brief composer  
✅ **Reusable components** (Accordion, Status, Badge, Export)  
✅ **Custom hooks** (useApi, useAuth, useStreamingSource)  
✅ **API client** wrappers  
✅ **Route guards** and loading states  
✅ **Export** functionality (Markdown/JSON)  
✅ **SSE placeholder** for streaming  
✅ **npm run lint** passes  
✅ **Responsive design**  

## 🔄 Navigation Flow

1. **Landing Page** → Sign Up/Login
2. **Authentication** → Dashboard (protected)
3. **Dashboard** → Briefs List
4. **Briefs List** → Create New Brief
5. **Brief Composer** → AI Generation + Export

## 🎨 UI Components

### SectionAccordion
Expandable/collapsible sections with smooth animations

### StreamingStatus
Real-time status indicator for AI operations

### PlanBadge
User plan/subscription badge with variants

### ExportMenu
Dropdown menu for exporting in different formats

## 🪝 Custom Hooks

### useApi
Generic API hook with loading/error states and retries

### useAuth
Authentication state management with login/logout

### useStreamingSource
Server-sent events handling for real-time updates

## 📝 Notes

- Mock data used for demonstration
- Backend integration ready with Express API client
- Responsive design works on mobile/tablet/desktop
- All forms include validation
- Loading states for better UX
- Error handling throughout the app