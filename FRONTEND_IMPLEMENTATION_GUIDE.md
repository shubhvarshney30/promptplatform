# Frontend Implementation Guide - AI Prompt Social Platform

## 📋 Executive Summary

This document provides a comprehensive frontend implementation guide for building an AI-focused social media platform where creators share AI-generated content alongside the prompts that created them. This is the **V1 MVP** implementation roadmap.

---

## 🎯 Project Overview

**Product Vision:** A social platform for discovering, sharing, and learning from AI prompts and generated content.

**Target Users:**
- **Creators:** AI artists sharing their work & prompts
- **Consumers:** People seeking high-quality prompts to learn from

**Core Value Proposition:** Learn prompt engineering through real examples, discover amazing AI content, join a creative community.

---

## 🏗️ Technical Architecture

### **Frontend Stack (Next.js 14+)**

```
Technology Stack:
├── Framework: Next.js 14+ (App Router)
├── Language: TypeScript
├── Styling: Tailwind CSS
├── UI Components: Shadcn/ui
├── State Management: Zustand
├── Data Fetching: React Query (TanStack Query)
├── Form Handling: React Hook Form + Zod
├── Animation: Framer Motion (optional)
├── Icons: Lucide React
└── Image Handling: Next/Image with optimization
```

### **Backend/Infrastructure**
```
Backend Services:
├── Database: PostgreSQL (Supabase)
├── Authentication: Supabase Auth (Email + Google OAuth)
├── File Storage: Supabase Storage / Cloudinary
├── Cache Layer: Redis (Upstash)
├── Background Jobs: Bull/BullMQ
├── API Layer: Next.js API Routes
├── AI Service: OpenAI GPT-4 / Claude 3
└── Hosting: Vercel
```

---

## 📁 Project Structure

```
PromptsAi/
├── app/                                    # Next.js 14 App Router
│   ├── (auth)/                            # Auth route group
│   │   ├── login/
│   │   │   └── page.tsx                   # Login page
│   │   ├── signup/
│   │   │   └── page.tsx                   # Signup page
│   │   ├── forgot-password/
│   │   │   └── page.tsx                   # Password reset
│   │   └── layout.tsx                     # Auth layout wrapper
│   │
│   ├── (main)/                            # Main app route group (authenticated)
│   │   ├── feed/
│   │   │   └── page.tsx                   # Home feed (personalized)
│   │   ├── trending/
│   │   │   └── page.tsx                   # Trending feed
│   │   ├── explore/
│   │   │   └── page.tsx                   # Explore/discovery page
│   │   ├── search/
│   │   │   └── page.tsx                   # Search results
│   │   ├── create/
│   │   │   └── page.tsx                   # Post creation form
│   │   ├── post/
│   │   │   └── [id]/
│   │   │       └── page.tsx               # Post detail view
│   │   ├── profile/
│   │   │   ├── [username]/
│   │   │   │   └── page.tsx               # Public profile view
│   │   │   └── me/
│   │   │       └── page.tsx               # Current user profile
│   │   ├── saved/
│   │   │   └── page.tsx                   # Saved posts
│   │   ├── notifications/
│   │   │   └── page.tsx                   # Notification center
│   │   ├── settings/
│   │   │   └── page.tsx                   # User settings
│   │   └── layout.tsx                     # Main app layout (nav, sidebar)
│   │
│   ├── (onboarding)/                      # Onboarding flow
│   │   ├── welcome/
│   │   │   └── page.tsx                   # Welcome screen
│   │   ├── interests/
│   │   │   └── page.tsx                   # Interest selection
│   │   ├── tools/
│   │   │   └── page.tsx                   # AI tools selection
│   │   └── layout.tsx                     # Onboarding layout
│   │
│   ├── api/                               # API Routes
│   │   ├── auth/
│   │   │   ├── signup/route.ts
│   │   │   ├── login/route.ts
│   │   │   ├── logout/route.ts
│   │   │   ├── refresh/route.ts
│   │   │   └── reset-password/route.ts
│   │   ├── users/
│   │   │   ├── [username]/route.ts
│   │   │   └── me/route.ts
│   │   ├── posts/
│   │   │   ├── route.ts                   # GET (feed), POST (create)
│   │   │   └── [id]/
│   │   │       ├── route.ts               # GET, PATCH, DELETE
│   │   │       ├── like/route.ts
│   │   │       ├── save/route.ts
│   │   │       └── comments/route.ts
│   │   ├── comments/
│   │   │   └── [id]/route.ts
│   │   ├── ai/
│   │   │   └── enhance-prompt/route.ts
│   │   ├── search/
│   │   │   └── route.ts
│   │   ├── notifications/
│   │   │   ├── route.ts
│   │   │   └── read/route.ts
│   │   └── upload/
│   │       └── image/route.ts
│   │
│   ├── layout.tsx                         # Root layout
│   ├── page.tsx                           # Landing page (public)
│   ├── globals.css                        # Global styles
│   ├── error.tsx                          # Error boundary
│   ├── loading.tsx                        # Loading state
│   └── not-found.tsx                      # 404 page
│
├── components/                            # React components
│   ├── ui/                                # Shadcn/ui components
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   ├── dropdown-menu.tsx
│   │   ├── avatar.tsx
│   │   ├── badge.tsx
│   │   ├── skeleton.tsx
│   │   ├── toast.tsx
│   │   └── ... (other shadcn components)
│   │
│   ├── layout/                            # Layout components
│   │   ├── Navbar.tsx                     # Top navigation
│   │   ├── Sidebar.tsx                    # Left sidebar (desktop)
│   │   ├── MobileNav.tsx                  # Bottom nav (mobile)
│   │   ├── Footer.tsx                     # Site footer
│   │   └── Container.tsx                  # Content wrapper
│   │
│   ├── feed/                              # Feed-related components
│   │   ├── FeedContainer.tsx              # Main feed wrapper
│   │   ├── PostCard.tsx                   # Post card in feed
│   │   ├── PostCardSkeleton.tsx           # Loading skeleton
│   │   ├── InfiniteScroll.tsx             # Infinite scroll wrapper
│   │   └── EmptyFeed.tsx                  # Empty state
│   │
│   ├── post/                              # Post-related components
│   │   ├── PostDetail.tsx                 # Full post view
│   │   ├── PostActions.tsx                # Like, Comment, Save buttons
│   │   ├── PromptDisplay.tsx              # Prompt display box
│   │   ├── CommentSection.tsx             # Comments list
│   │   ├── CommentForm.tsx                # Add comment form
│   │   ├── ShareModal.tsx                 # Social sharing modal
│   │   └── ImageViewer.tsx                # Lightbox/zoom view
│   │
│   ├── create/                            # Post creation components
│   │   ├── CreatePostForm.tsx             # Main creation form
│   │   ├── ImageUpload.tsx                # Image upload area
│   │   ├── PromptEditor.tsx               # Prompt text editor
│   │   ├── TagInput.tsx                   # Tag input field
│   │   ├── CategorySelect.tsx             # Category selector
│   │   └── PostPreview.tsx                # Preview before publish
│   │
│   ├── ai/                                # AI enhancement feature
│   │   ├── AIEnhanceModal.tsx             # AI chatbot modal
│   │   ├── ChatInterface.tsx              # Chat UI
│   │   ├── ChatMessage.tsx                # Individual message
│   │   ├── QuickActions.tsx               # Predefined prompts
│   │   └── UsageCounter.tsx               # Requests remaining
│   │
│   ├── profile/                           # Profile components
│   │   ├── ProfileHeader.tsx              # Profile banner/info
│   │   ├── ProfileStats.tsx               # Posts, followers count
│   │   ├── ProfileTabs.tsx                # Posts/Saved tabs
│   │   ├── PostsGrid.tsx                  # Masonry grid layout
│   │   ├── EditProfileModal.tsx           # Edit profile form
│   │   └── FollowButton.tsx               # Follow/Unfollow button
│   │
│   ├── onboarding/                        # Onboarding components
│   │   ├── OnboardingProgress.tsx         # Progress indicator
│   │   ├── InterestSelector.tsx           # Multi-select interests
│   │   ├── ToolSelector.tsx               # Multi-select AI tools
│   │   └── WelcomeScreen.tsx              # Welcome message
│   │
│   ├── search/                            # Search components
│   │   ├── SearchBar.tsx                  # Global search input
│   │   ├── SearchFilters.tsx              # Filter options
│   │   ├── SearchResults.tsx              # Results display
│   │   └── SearchSuggestions.tsx          # Autocomplete suggestions
│   │
│   ├── auth/                              # Authentication components
│   │   ├── LoginForm.tsx                  # Email/password login
│   │   ├── SignupForm.tsx                 # Registration form
│   │   ├── OAuthButtons.tsx               # Google OAuth button
│   │   ├── ForgotPasswordForm.tsx         # Password reset
│   │   └── AuthGuard.tsx                  # Protected route wrapper
│   │
│   ├── notifications/                     # Notification components
│   │   ├── NotificationBell.tsx           # Bell icon with badge
│   │   ├── NotificationList.tsx           # List of notifications
│   │   ├── NotificationItem.tsx           # Single notification
│   │   └── NotificationDropdown.tsx       # Dropdown menu
│   │
│   └── shared/                            # Shared/common components
│       ├── UserAvatar.tsx                 # User profile picture
│       ├── LoadingSpinner.tsx             # Loading indicator
│       ├── ErrorMessage.tsx               # Error display
│       ├── ConfirmDialog.tsx              # Confirmation modal
│       ├── Toast.tsx                      # Toast notifications
│       ├── ImageOptimized.tsx             # Optimized image component
│       └── CopyButton.tsx                 # Copy to clipboard button
│
├── lib/                                   # Utility libraries
│   ├── supabase/
│   │   ├── client.ts                      # Supabase client setup
│   │   ├── server.ts                      # Server-side Supabase
│   │   └── middleware.ts                  # Auth middleware
│   ├── api/
│   │   ├── client.ts                      # API client wrapper
│   │   ├── endpoints.ts                   # API endpoint constants
│   │   └── types.ts                       # API types
│   ├── utils/
│   │   ├── cn.ts                          # Tailwind class merger
│   │   ├── validation.ts                  # Form validators
│   │   ├── date.ts                        # Date formatting
│   │   ├── image.ts                       # Image utilities
│   │   └── string.ts                      # String utilities
│   ├── constants/
│   │   ├── categories.ts                  # Interest categories
│   │   ├── ai-tools.ts                    # AI tools list
│   │   └── config.ts                      # App configuration
│   └── hooks/                             # Custom React hooks
│       ├── useAuth.ts                     # Authentication hook
│       ├── usePosts.ts                    # Posts data hook
│       ├── useInfiniteScroll.ts           # Infinite scroll hook
│       ├── useDebounce.ts                 # Debounce hook
│       ├── useLocalStorage.ts             # LocalStorage hook
│       └── useMediaQuery.ts               # Responsive hook
│
├── store/                                 # Zustand state management
│   ├── authStore.ts                       # Auth state
│   ├── feedStore.ts                       # Feed state
│   ├── uiStore.ts                         # UI state (modals, etc.)
│   └── notificationStore.ts               # Notifications state
│
├── types/                                 # TypeScript type definitions
│   ├── database.types.ts                  # Supabase generated types
│   ├── post.ts                            # Post types
│   ├── user.ts                            # User types
│   ├── comment.ts                         # Comment types
│   └── index.ts                           # Export all types
│
├── config/                                # Configuration files
│   ├── site.ts                            # Site metadata
│   └── routes.ts                          # Route definitions
│
├── styles/                                # Additional styles (if needed)
│   └── components/                        # Component-specific CSS
│
├── public/                                # Static assets
│   ├── images/
│   │   ├── logo.svg
│   │   ├── hero.png
│   │   └── placeholder.png
│   ├── icons/
│   │   └── ... (favicons, etc.)
│   └── fonts/                             # Custom fonts (if any)
│
├── .env.local                             # Environment variables
├── .env.example                           # Example env file
├── next.config.ts                         # Next.js configuration
├── tailwind.config.js                     # Tailwind configuration
├── tsconfig.json                          # TypeScript configuration
├── package.json                           # Dependencies
├── .eslintrc.json                         # ESLint config
├── .prettierrc                            # Prettier config
└── README.md                              # PRD document (already exists)
```

---

## 🎨 Design System Specifications

### **Color Palette**

```typescript
// tailwind.config.js
const colors = {
  primary: {
    DEFAULT: '#6366f1',    // Indigo
    50: '#eef2ff',
    100: '#e0e7ff',
    500: '#6366f1',
    600: '#4f46e5',
    700: '#4338ca',
  },
  secondary: {
    DEFAULT: '#8b5cf6',    // Purple
    500: '#8b5cf6',
    600: '#7c3aed',
  },
  success: '#10b981',      // Green
  warning: '#f59e0b',      // Amber
  error: '#ef4444',        // Red
  
  // Light mode
  background: {
    light: '#ffffff',
    surface: '#f8fafc',
  },
  
  // Dark mode
  dark: {
    background: '#0f172a',
    surface: '#1e293b',
    border: '#334155',
    text: '#f1f5f9',
  },
}
```

### **Typography**

```css
/* globals.css */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Fira+Code&display=swap');

:root {
  --font-sans: 'Inter', sans-serif;
  --font-mono: 'Fira Code', monospace;
}

/* Font sizes (Tailwind) */
.text-xs:   12px
.text-sm:   14px
.text-base: 16px
.text-lg:   18px
.text-xl:   20px
.text-2xl:  24px
.text-3xl:  30px
.text-4xl:  36px
```

### **Spacing System**

```
Tailwind spacing scale:
4px   (p-1)
8px   (p-2)
12px  (p-3)
16px  (p-4)
20px  (p-5)
24px  (p-6)
32px  (p-8)
40px  (p-10)
48px  (p-12)
64px  (p-16)
```

### **Responsive Breakpoints**

```javascript
// tailwind.config.js
screens: {
  'sm': '640px',   // Mobile landscape
  'md': '768px',   // Tablet
  'lg': '1024px',  // Desktop
  'xl': '1280px',  // Large desktop
  '2xl': '1536px', // Ultra-wide
}
```

---

## 🔑 Key Features Implementation

### **1. Landing Page**

**Components:**
- Hero section with animated content showcase
- Feature highlights (3 sections)
- Sample feed preview (carousel)
- Social proof section
- Footer with links

**Technical Requirements:**
- Server-side rendering (SSR)
- Lighthouse score 90+
- Load time < 2 seconds
- Responsive across all breakpoints

**File:** `app/page.tsx`

---

### **2. Authentication System**

**Supported Methods:**
1. Email + Password
2. Google OAuth
3. Magic Link (optional V2)

**Flow:**
```
Landing Page → Click "Get Started" 
  → Auth Modal (Login or Signup tabs)
  → Complete Auth
  → [New User] Onboarding
  → [Returning User] Feed
```

**Components:**
- `components/auth/LoginForm.tsx`
- `components/auth/SignupForm.tsx`
- `components/auth/OAuthButtons.tsx`

**Key Features:**
- Form validation with Zod
- Error handling with friendly messages
- Loading states
- Redirect after successful auth

---

### **3. Onboarding Flow**

**3 Screens:**

**Screen 1: Welcome**
- Welcome message
- Brief product explanation
- Progress: 1/3

**Screen 2: Interests**
- Multi-select categories (max 5)
- Options: AI Art, Photography, Character Design, etc.
- Progress: 2/3

**Screen 3: AI Tools**
- Multi-select tools
- Options: ChatGPT, Midjourney, DALL-E, etc.
- Checkbox: "I'm a creator"
- Progress: 3/3

**Components:**
- `components/onboarding/InterestSelector.tsx`
- `components/onboarding/ToolSelector.tsx`
- `components/onboarding/OnboardingProgress.tsx`

**Technical:**
- Save preferences to database
- Allow skip
- Can be edited later in settings

---

### **4. Feed System**

**Feed Algorithm (V1):**
```typescript
Priority Score = 
  (Recency × 0.4) + 
  (Engagement × 0.3) + 
  (Interest Match × 0.3)
```

**Feed Types:**
1. **Home Feed** (personalized)
2. **Trending Feed** (high engagement 24-48hrs)
3. **Following Feed** (V2)

**Components:**
- `components/feed/FeedContainer.tsx`
- `components/feed/PostCard.tsx`
- `components/feed/InfiniteScroll.tsx`

**Technical:**
- Infinite scroll (load 20 posts per page)
- Cursor-based pagination
- Optimistic UI updates
- Skeleton loaders
- Pull-to-refresh on mobile

**Key Features:**
- Post card shows: image, title, creator, engagement stats
- Click to view full post
- Like/Save from feed
- "New posts" floating indicator

---

### **5. Post Creation**

**Form Fields:**
1. **Image Upload** (Required) - Drag & drop or click
2. **Title** (Required) - Max 200 chars
3. **Description** (Optional) - Rich text, max 2000 chars
4. **Prompt** (Required) - Max 5000 chars, with AI enhance button
5. **Negative Prompt** (Optional) - Max 2000 chars
6. **AI Tool** (Required) - Dropdown
7. **Model Version** (Optional) - Text input
8. **Category** (Required) - Single select
9. **Tags** (Optional) - Max 10 tags
10. **Advanced Settings** - NSFW toggle, comments enabled

**Components:**
- `components/create/CreatePostForm.tsx`
- `components/create/ImageUpload.tsx`
- `components/create/PromptEditor.tsx`
- `components/create/TagInput.tsx`

**Technical:**
- Autosave draft every 30 seconds (localStorage)
- Save draft to DB button
- Image compression before upload
- Client + server validation
- Optimistic UI on publish

---

### **6. Post Detail View**

**Layout:**
```
┌─────────────────────────────────┐
│ [← Back]      [Share] [•••]     │
├─────────────────────────────────┤
│     [Full-width Image]          │
├─────────────────────────────────┤
│ @username [Follow]              │
│ Posted 2 hours ago              │
├─────────────────────────────────┤
│ [Title - Bold, 24px]            │
│ [Description text...]           │
├─────────────────────────────────┤
│ 💬42  ❤️128  🔖15  👁️1.2K     │
│ [Like] [Comment] [Save]         │
├─────────────────────────────────┤
│ 📝 THE PROMPT                   │
│ ┌─────────────────────────────┐ │
│ │ [Prompt text...]            │ │
│ │ [Copy] [Enhance with AI 🤖] │ │
│ └─────────────────────────────┘ │
│ AI Tool: Midjourney v5.2        │
│ Tags: #fantasy #landscape       │
├─────────────────────────────────┤
│ COMMENTS (42)                   │
│ [Comment input]                 │
│ [@user1] Great prompt!          │
└─────────────────────────────────┘
```

**Components:**
- `components/post/PostDetail.tsx`
- `components/post/PostActions.tsx`
- `components/post/PromptDisplay.tsx`
- `components/post/CommentSection.tsx`

**Interactions:**
- Like (animated heart, optimistic update)
- Comment (scroll to section, focus input)
- Save (add to saved collection)
- Copy prompt (clipboard + toast)
- Share (modal with social options)
- Image zoom (lightbox)

---

### **7. AI Prompt Enhancement**

**UI: Chatbot Modal**
```
┌────────────────────────────────┐
│ 🤖 AI Assistant        [Close] │
├────────────────────────────────┤
│ Your prompt: "A sunset..."     │
├────────────────────────────────┤
│ 💬 Chat History                │
│ ┌──────────────────────────┐   │
│ │ You: Make it detailed    │   │
│ │                          │   │
│ │ AI: Enhanced version...  │   │
│ │ [Use This] [Continue]    │   │
│ └──────────────────────────┘   │
├────────────────────────────────┤
│ [Type request...] [Send]       │
│                                │
│ Quick Actions:                 │
│ • Make more detailed           │
│ • Add artistic style           │
└────────────────────────────────┘
```

**Components:**
- `components/ai/AIEnhanceModal.tsx`
- `components/ai/ChatInterface.tsx`
- `components/ai/QuickActions.tsx`

**Features:**
- Streaming AI responses (show as it generates)
- Conversation history (last 5 messages)
- Quick action buttons
- "Use This Prompt" replaces original
- Daily limit: 10 requests per user
- Usage counter display

**Technical:**
- OpenAI/Claude API integration
- Server-side streaming
- Rate limiting on backend
- Error handling for API failures

---

### **8. User Profile**

**Sections:**

**Profile Header:**
- Profile picture
- Username
- Follow button / Edit profile button
- Bio
- Stats: Posts, Followers
- Links (website, social media)

**Navigation Tabs:**
- Posts (grid layout)
- Saved (only for owner)
- Liked (optional, privacy setting)

**Components:**
- `components/profile/ProfileHeader.tsx`
- `components/profile/PostsGrid.tsx`
- `components/profile/EditProfileModal.tsx`

**Technical:**
- Public profiles (SEO optimized)
- Masonry/grid layout for posts
- Infinite scroll
- Filter by category
- Sort options

---

### **9. Search & Discovery**

**Search Types:**
1. **Global Search** - Posts, Users, Tags
2. **Tag Browse** - Filter by tag
3. **Category Browse** - Dedicated category pages

**Search UI:**
```
┌────────────────────────────────┐
│ 🔍 "sunset landscape"          │
│ [All] [Posts] [Users] [Tags]   │
│                                │
│ FILTERS:                       │
│ Category: [All ▼]              │
│ AI Tool: [All ▼]               │
│ Sort: [Relevance ▼]            │
│                                │
│ [Results...]                   │
└────────────────────────────────┘
```

**Components:**
- `components/search/SearchBar.tsx`
- `components/search/SearchResults.tsx`
- `components/search/SearchFilters.tsx`

**Technical:**
- PostgreSQL full-text search (V1)
- Debounced search (300ms)
- Autocomplete suggestions
- Highlight search terms
- Track queries for analytics

---

### **10. Notifications**

**Notification Types (V1):**
1. Someone liked your post
2. Someone commented on your post
3. Someone followed you
4. Someone replied to your comment

**UI: Notification Center**
```
┌────────────────────────────────┐
│ 🔔 Notifications    [Mark All] │
├────────────────────────────────┤
│ ● @user1 liked your post       │
│   "Cyberpunk cityscape..."     │
│   2 hours ago                  │
├────────────────────────────────┤
│ ○ @user2 followed you          │
│   5 hours ago                  │
└────────────────────────────────┘
```

**Components:**
- `components/notifications/NotificationBell.tsx`
- `components/notifications/NotificationList.tsx`

**Technical:**
- Real-time updates (poll every 30s or WebSocket)
- Badge count on bell icon
- Mark as read on click
- Paginated list (50 max shown)

---

## 📊 Data Models (TypeScript Types)

### **User Type**

```typescript
// types/user.ts
export interface User {
  id: string;
  email: string;
  username: string;
  profile_picture_url?: string;
  bio?: string;
  created_at: string;
  updated_at: string;
  is_creator: boolean;
  is_active: boolean;
  
  // Stats (joined from separate query)
  posts_count?: number;
  followers_count?: number;
  following_count?: number;
}

export interface UserPreferences {
  id: string;
  user_id: string;
  interests: string[];
  ai_tools: string[];
  completed_onboarding: boolean;
  onboarding_completed_at?: string;
}
```

### **Post Type**

```typescript
// types/post.ts
export interface Post {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  
  // AI Content
  image_url: string;
  image_width?: number;
  image_height?: number;
  thumbnail_url?: string;
  
  // Prompt Data
  prompt_text: string;
  negative_prompt?: string;
  ai_tool: string;
  model_version?: string;
  
  // Metadata
  category: string;
  tags: string[];
  
  // Engagement (denormalized)
  likes_count: number;
  comments_count: number;
  saves_count: number;
  views_count: number;
  
  // System
  is_published: boolean;
  is_nsfw: boolean;
  created_at: string;
  updated_at: string;
  
  // Relationships (joined)
  user?: User;
  is_liked?: boolean;     // By current user
  is_saved?: boolean;     // By current user
}

export interface PostDraft {
  id: string;
  user_id: string;
  draft_data: Partial<Post>;
  created_at: string;
  updated_at: string;
}
```

### **Comment Type**

```typescript
// types/comment.ts
export interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  is_edited: boolean;
  created_at: string;
  updated_at: string;
  
  // Relationships
  user?: User;
}
```

### **Notification Type**

```typescript
// types/notification.ts
export interface Notification {
  id: string;
  recipient_id: string;
  actor_id: string;
  notification_type: 'like' | 'comment' | 'follow' | 'reply';
  entity_type?: 'post' | 'comment';
  entity_id?: string;
  content?: string;
  is_read: boolean;
  created_at: string;
  
  // Relationships
  actor?: User;
  post?: Post;
}
```

---

## 🔌 API Integration

### **API Client Setup**

```typescript
// lib/api/client.ts
import axios from 'axios';

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor (add auth token)
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor (handle errors)
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Refresh token or redirect to login
    }
    return Promise.reject(error);
  }
);
```

### **React Query Hooks**

```typescript
// lib/hooks/usePosts.ts
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';

export function useFeed() {
  return useInfiniteQuery({
    queryKey: ['feed'],
    queryFn: async ({ pageParam = 0 }) => {
      const { data } = await apiClient.get('/posts', {
        params: { cursor: pageParam, limit: 20 }
      });
      return data;
    },
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });
}

export function useLikePost() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (postId: string) => 
      apiClient.post(`/posts/${postId}/like`),
    onMutate: async (postId) => {
      // Optimistic update
      await queryClient.cancelQueries(['feed']);
      // ... update cache
    },
    onError: () => {
      // Rollback on error
      queryClient.invalidateQueries(['feed']);
    },
  });
}
```

---

## 🎯 Performance Optimization

### **Image Optimization**

```typescript
// components/shared/ImageOptimized.tsx
import Image from 'next/image';

export function ImageOptimized({ src, alt, ...props }) {
  return (
    <Image
      src={src}
      alt={alt}
      loading="lazy"
      placeholder="blur"
      blurDataURL="/placeholder.png"
      quality={85}
      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
      {...props}
    />
  );
}
```

### **Code Splitting**

```typescript
// Lazy load heavy components
const AIEnhanceModal = dynamic(() => import('@/components/ai/AIEnhanceModal'), {
  loading: () => <LoadingSpinner />,
  ssr: false,
});
```

### **Caching Strategy**

```typescript
// React Query global config
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,    // 5 minutes
      cacheTime: 10 * 60 * 1000,   // 10 minutes
      refetchOnWindowFocus: false,
    },
  },
});
```

---

## 🧪 Testing Strategy

### **Unit Tests (Vitest)**
- Component logic
- Utility functions
- Custom hooks

### **Integration Tests**
- API route handlers
- Form submissions
- Data fetching

### **E2E Tests (Playwright)**
- User signup flow
- Post creation flow
- Feed browsing
- AI enhancement feature

---

## 📦 Environment Variables

```bash
# .env.example

# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Cloudinary (or Supabase Storage)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# OpenAI/Claude
OPENAI_API_KEY=
# OR
CLAUDE_API_KEY=

# Redis (Upstash)
REDIS_URL=

# Site Config
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=PromptsAi

# Analytics
NEXT_PUBLIC_POSTHOG_KEY=
NEXT_PUBLIC_POSTHOG_HOST=
```

---

## 🚀 Development Workflow

### **Sprint 1 (Weeks 1-2): Foundation**
- [ ] Set up Next.js 14 project
- [ ] Configure Supabase
- [ ] Set up Tailwind + Shadcn/ui
- [ ] Landing page (static)
- [ ] Auth flows (signup, login, OAuth)
- [ ] Basic navigation

### **Sprint 2 (Weeks 3-4): Core Features Part 1**
- [ ] Database schema implementation
- [ ] Onboarding flow
- [ ] User profiles
- [ ] Post creation form
- [ ] Image upload to CDN

### **Sprint 3 (Weeks 5-6): Core Features Part 2**
- [ ] Feed algorithm
- [ ] Post detail view
- [ ] Like/save/comment
- [ ] Profile with posts grid
- [ ] Basic search

### **Sprint 4 (Week 7): AI Enhancement**
- [ ] AI enhancement modal
- [ ] API integration (OpenAI/Claude)
- [ ] Rate limiting
- [ ] Streaming conversation UI

### **Sprint 5 (Week 8): Polish**
- [ ] Bug fixes
- [ ] Performance optimization
- [ ] SEO optimization
- [ ] Mobile responsiveness
- [ ] Accessibility audit

### **Sprint 6 (Weeks 9-10): Beta Launch**
- [ ] Deploy to production
- [ ] Beta user invites
- [ ] Feedback collection
- [ ] Iteration

---

## ✅ Success Metrics (First 90 Days)

**User Acquisition:**
- 1,000+ registered users
- 300+ active creators

**Engagement:**
- 20% DAU/MAU ratio
- 5+ minute average session
- 10% of users create posts

**Technical:**
- 99.5% uptime
- API p95 < 1 second
- Page load p95 < 3 seconds

---

## 🔗 Key Resources

- **Next.js Docs:** https://nextjs.org/docs
- **Supabase Docs:** https://supabase.com/docs
- **Tailwind CSS:** https://tailwindcss.com/docs
- **Shadcn/ui:** https://ui.shadcn.com
- **React Query:** https://tanstack.com/query

---

**This guide provides the complete frontend architecture and implementation roadmap for the AI Prompt Social Platform V1 MVP. All specifications are aligned with the PRD in README.md.**
