# PromptsAi Frontend Theme Guide

A comprehensive design system for maintaining visual consistency across the entire PromptsAi platform.

---

## 1. Color Palette

### Primary Colors
| Name | Hex | RGB | Usage |
|------|-----|-----|-------|
| **Background** | `#000000` | `rgb(0, 0, 0)` | Main page background |
| **Foreground** | `#FFFFFF` | `rgb(255, 255, 255)` | Primary text |
| **Accent Lime** | `#A7F175` | `rgb(167, 241, 117)` | Primary CTAs, highlights |
| **Accent Lime Dark** | `#8BD95E` | `rgb(139, 217, 94)` | Hover states for lime |
| **Accent Teal** | `#0DC7C5` | `rgb(13, 199, 197)` | Secondary accent, glows |
| **CTA Text** | `#0E1318` | `rgb(14, 19, 24)` | Text on lime buttons |

### Neutral Shades
| Name | Usage | Value |
|------|-------|-------|
| **Gray 300** | Subtle headings | `text-gray-300` / `#D1D5DB` |
| **Gray 400** | Nav links | `text-gray-400` / `#9CA3AF` |
| **Gray 500** | Body text | `text-gray-500` / `#6B7280` |
| **Gray 600** | Muted text | `text-gray-600` / `#4B5563` |
| **White/5** | Borders | `border-white/5` |
| **White/8** | Card borders | `rgba(255, 255, 255, 0.08)` |
| **White/10** | Subtle backgrounds | `rgba(255, 255, 255, 0.1)` |

### Glow Colors (with opacity)
```css
/* Teal Glow */
rgba(13, 199, 197, 0.15)

/* Purple Glow */
rgba(139, 92, 246, 0.1)

/* Lime Glow */
rgba(167, 241, 117, 0.12)
```

---

## 2. Typography

### Font Families
```css
/* Headings - Elegant Serif */
font-family: 'Playfair Display', serif;

/* Body - Clean Sans-Serif */
font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
```

### Heading Sizes (Responsive)
| Class | Size | Usage |
|-------|------|-------|
| `.heading-lg` | `clamp(3.5rem, 10vw, 9rem)` | Hero headlines |
| `.heading-md` | `clamp(2.5rem, 6vw, 4.5rem)` | Section titles |
| `.heading-sm` | `clamp(1.5rem, 3vw, 2.5rem)` | Sub-sections |

### Heading Style
```css
.heading-display {
  font-family: 'Playfair Display', serif;
  font-weight: 700;
  line-height: 0.96;        /* Very tight */
  letter-spacing: -0.02em;  /* Slight negative spacing */
}
```

### Body Text Scale
| Size | Usage |
|------|-------|
| `text-xs` (12px) | Labels, metadata |
| `text-sm` (14px) | Secondary text, buttons |
| `text-base` (16px) | Body paragraphs |
| `text-lg` (18px) | Lead paragraphs |

---

## 3. Components

### Buttons

#### Primary Button (CTA)
```jsx
<button className="btn-primary">Get Started</button>
```
```css
.btn-primary {
  padding: 0.875rem 2rem;
  font-size: 0.875rem;
  font-weight: 500;
  border-radius: 9999px;         /* Pill shape */
  background-color: #A7F175;     /* Lime */
  color: #0E1318;                /* Dark text */
  transition: all 0.2s ease;
}
.btn-primary:hover {
  background-color: #8BD95E;
  transform: scale(1.02);
}
```

#### Secondary Button
```jsx
<button className="btn-secondary">Learn More</button>
```
```css
.btn-secondary {
  padding: 0.75rem 1.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  border-radius: 9999px;
  background-color: rgba(255, 255, 255, 0.08);
  color: #FFFFFF;
  border: 1px solid rgba(255, 255, 255, 0.1);
}
.btn-secondary:hover {
  background-color: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 255, 255, 0.2);
}
```

### Cards

#### Glass Card
```jsx
<div className="glass-card p-8">Content</div>
```
```css
.glass-card {
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 1.5rem;     /* 24px */
}
```

#### Gradient Border Card
```jsx
<div className="gradient-border p-6">Content</div>
```
```css
.gradient-border {
  background: linear-gradient(#000, #000) padding-box,
              linear-gradient(135deg, #0DC7C5, #A7F175) border-box;
  border: 1px solid transparent;
  border-radius: 1rem;
}
```

### Icon Containers
```jsx
<div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#A7F175]/10 text-2xl">
  🎨
</div>
```

---

## 4. Visual Effects

### Radial Glow Effects
```css
/* Teal Glow - Behind hero content */
.glow-teal {
  background: radial-gradient(ellipse at center, rgba(13, 199, 197, 0.15) 0%, transparent 70%);
}

/* Purple Glow - Accent areas */
.glow-purple {
  background: radial-gradient(ellipse at center, rgba(139, 92, 246, 0.1) 0%, transparent 70%);
}

/* Lime Glow - CTA accent */
.glow-lime {
  background: radial-gradient(ellipse at center, rgba(167, 241, 117, 0.12) 0%, transparent 70%);
}
```

### Edge Glows
```jsx
{/* Add to page container */}
<div className="edge-glow-left" />
<div className="edge-glow-right" />
```

### Text Gradient
```jsx
<span className="text-gradient">highlighted text</span>
```
```css
.text-gradient {
  background: linear-gradient(135deg, #A7F175 0%, #0DC7C5 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
```

---

## 5. Animations

### Fade In Up (Entry Animation)
```jsx
<div className="animate-fade-in-up opacity-0" style={{ animationDelay: "0.1s" }}>
  Content
</div>
```
```css
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fade-in-up {
  animation: fadeInUp 0.8s ease-out forwards;
}
```

### Carousel Scroll
```css
/* Left scroll */
.animate-scroll-left {
  animation: scroll-left 40s linear infinite;
}

/* Right scroll (opposite direction) */
.animate-scroll-right {
  animation: scroll-right 40s linear infinite;
}

/* Pause on hover */
.animate-scroll-left:hover,
.animate-scroll-right:hover {
  animation-play-state: paused;
}
```

### Marquee Text
```css
.animate-marquee {
  animation: marquee 20s linear infinite;
}
```

### Hover Effects
```css
/* Subtle scale */
transition-transform duration-300 hover:scale-[1.02]

/* Image zoom */
transition-transform duration-500 group-hover:scale-110
```

---

## 6. Layout Patterns

### Container Widths
| Class | Max Width |
|-------|-----------|
| `max-w-7xl` | 1280px (navigation, footer) |
| `max-w-5xl` | 1024px (content sections) |
| `max-w-4xl` | 896px (CTA sections) |
| `max-w-2xl` | 672px (text blocks) |
| `max-w-xl` | 576px (narrow text) |

### Spacing Scale
| Size | Usage |
|------|-------|
| `px-6 lg:px-10` | Horizontal padding |
| `py-5` | Navigation |
| `py-12` | Footer |
| `py-20 lg:py-32` | Sections |
| `gap-6` | Card grids |
| `gap-8` | Nav links |
| `mb-6` | Heading to content |
| `mb-10` | Content to CTA |
| `mb-16` | Text to cards |

### Section Margins
```css
mt-20 lg:mt-32  /* Between major sections */
```

---

## 7. Border & Radius

### Border Radius Scale
| Token | Value | Usage |
|-------|-------|-------|
| `rounded-full` | 9999px | Buttons, avatars |
| `rounded-2xl` | 1rem (16px) | Image cards |
| `rounded-xl` | 0.75rem (12px) | Standard cards |
| Glass card | 1.5rem (24px) | Feature cards |

### Border Colors
```css
border-white/5   /* Subtle dividers */
border-white/10  /* Secondary button border */
rgba(255, 255, 255, 0.08)  /* Glass card border */
```

---

## 8. Image Treatment

### Card Images
```jsx
<div className="group relative overflow-hidden rounded-2xl">
  <img className="object-cover transition-transform duration-500 group-hover:scale-110" />
  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent 
                  opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
</div>
```

### Aspect Ratios
| Type | Desktop | Mobile |
|------|---------|--------|
| Showcase cards | 320×420 (3:4) | 240×300 |
| Post cards | 16:9 or 4:3 | Same |

---

## 9. Navigation Pattern

```jsx
<nav className="relative z-50 mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
  {/* Logo - Left */}
  <Link href="/">
    <span className="text-xl font-semibold tracking-tight">PromptsAi</span>
  </Link>

  {/* Links - Center (hidden mobile) */}
  <div className="hidden md:flex items-center gap-8">
    <Link className="text-sm text-gray-400 hover:text-white">Link</Link>
  </div>

  {/* CTA - Right */}
  <Link className="btn-primary">Get Started</Link>
</nav>
```

---

## 10. Responsive Breakpoints

| Breakpoint | Min Width | Usage |
|------------|-----------|-------|
| `sm:` | 640px | Stack → row for buttons |
| `md:` | 768px | Show center nav, larger text |
| `lg:` | 1024px | Full layout, larger spacing |
| `xl:` | 1280px | Max content widths |

---

## 11. CSS Variables Reference

```css
@theme inline {
  --color-background: #000000;
  --color-foreground: #ffffff;
  --color-accent-lime: #A7F175;
  --color-accent-lime-dark: #8BD95E;
  --color-accent-teal: #0DC7C5;
  --color-cta-text: #0E1318;
  --color-muted: #888888;
  --color-muted-dark: #666666;
  --font-heading: 'Playfair Display', serif;
  --font-body: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
}
```

---

## 12. Do's and Don'ts

### ✅ DO
- Use `bg-black` as the base background color
- Use serif font (`Playfair Display`) only for headings
- Keep buttons pill-shaped with `rounded-full`
- Apply radial glows subtly behind content
- Use staggered animation delays for entry effects
- Maintain generous vertical spacing between sections

### ❌ DON'T
- Use pure white backgrounds
- Mix heading and body fonts within the same context
- Use sharp corners (except for specific UI elements)
- Overuse glow effects (1-2 per viewport max)
- Use bright saturated colors outside the defined palette
- Skip the `pointer-events-none` on decorative elements

---

## Quick Reference Classes

```jsx
// Headings
className="heading-display heading-lg"
className="heading-display heading-md"
className="heading-display heading-sm"

// Buttons
className="btn-primary"
className="btn-secondary"

// Cards
className="glass-card"
className="gradient-border"

// Effects
className="text-gradient"
className="glow-teal"
className="glow-lime"
className="glow-purple"

// Animations
className="animate-fade-in-up opacity-0"
className="animate-scroll-left"
className="animate-scroll-right"
className="animate-marquee"

// Layout
className="edge-glow-left"
className="edge-glow-right"
```
