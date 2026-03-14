# API Console Design System Guide

## Color Palette

### GitHub-Inspired Dark Theme

```
Background:      #0f1115  (rgb(15, 17, 21))
Surface:         #161a1f  (rgb(22, 26, 31))
Panel:           #1c2128  (rgb(28, 33, 40))
Border:          #2a2f36  (rgb(42, 47, 54))
Text Primary:    #e6edf3  (rgb(230, 237, 243))
Text Secondary:  #9da7b3  (rgb(157, 167, 179))
Text Tertiary:   #6e7681  (rgb(110, 118, 129))

Success:         #3fb950  (rgb(63, 185, 80))
Warning:         #d29922  (rgb(210, 153, 34))
Error:           #f85149  (rgb(248, 81, 73))
Info:            #58a6ff  (rgb(88, 166, 255))
Accent:          #79c0ff  (rgb(121, 192, 255))
```

### Usage in Tailwind

```typescript
// Background
className="bg-[#0f1115]"  // Main background
className="bg-[#161a1f]"  // Surface
className="bg-[#1c2128]"  // Panel
className="bg-[#0f1115]"  // Input background

// Text
className="text-[#e6edf3]"  // Primary text
className="text-[#9da7b3]"  // Secondary text
className="text-[#6e7681]"  // Tertiary text

// Borders
className="border-[#2a2f36]"  // Border color

// Status
className="text-[#3fb950]"  // Success
className="text-[#f85149]"  // Error
className="text-[#58a6ff]"  // Info
```

## Typography

### Font Stack
- **UI Font**: Inter (system font fallback)
- **Monospace**: JetBrains Mono (for code)

### Font Sizes
- **10px**: Labels, badges, small text
- **11px**: Small body text, secondary info
- **12px**: Body text, default
- **14px**: Headings, section titles
- **16px**: Page titles, large headings

### Font Weights
- **400**: Regular text
- **500**: Medium (labels, buttons)
- **600**: Semibold (headings)
- **700**: Bold (emphasis)
- **Bold**: Monospace code

### Usage in Tailwind

```typescript
// Sizes
className="text-[10px]"  // Labels
className="text-xs"      // 12px
className="text-sm"      // 14px
className="text-base"    // 16px

// Weights
className="font-normal"    // 400
className="font-medium"    // 500
className="font-semibold"  // 600
className="font-bold"      // 700

// Monospace
className="font-mono"      // JetBrains Mono
```

## Spacing

### Base Unit: 8px

```
1   = 2px   (0.125rem)
1.5 = 6px   (0.375rem)
2   = 8px   (0.5rem)
3   = 12px  (0.75rem)
4   = 16px  (1rem)
6   = 24px  (1.5rem)
8   = 32px  (2rem)
```

### Common Patterns

```typescript
// Padding
className="p-2"   // 8px all sides
className="p-3"   // 12px all sides
className="p-4"   // 16px all sides
className="px-3"  // 12px horizontal
className="py-2"  // 8px vertical

// Margin
className="m-2"   // 8px all sides
className="mb-1"  // 2px bottom
className="gap-2" // 8px gap between items
className="gap-3" // 12px gap between items

// Gaps in flex/grid
className="gap-1.5"  // 6px
className="gap-2"    // 8px
className="gap-3"    // 12px
className="gap-4"    // 16px
```

## Component Patterns

### Card Pattern

```typescript
<div className="bg-[#1c2128] border border-[#2a2f36] rounded-lg p-4">
  {/* Card content */}
</div>
```

### Button Pattern

```typescript
// Primary button
<button className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded transition-colors">
  Action
</button>

// Outline button
<button className="px-4 py-2 border border-[#2a2f36] text-[#9da7b3] hover:text-white rounded transition-colors">
  Secondary
</button>
```

### Input Pattern

```typescript
<input
  className="h-9 px-3 bg-[#0f1115] border border-[#2a2f36] rounded text-[#e6edf3] text-xs focus:border-[#58a6ff] focus:outline-none transition-colors"
  placeholder="Enter value"
/>
```

### Badge Pattern

```typescript
<span className="inline-block px-2 py-1 rounded text-xs font-medium text-[#f8c555] border border-[#f8c555]/30">
  PUSH
</span>
```

### Tab Pattern

```typescript
<div className="flex items-center border-b border-[#2a2f36]">
  <button
    className={`px-4 py-2.5 text-xs font-medium transition-colors relative ${
      active ? "text-[#e6edf3]" : "text-[#9da7b3] hover:text-[#c9d1d9]"
    }`}
  >
    Tab Name
    {active && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500" />}
  </button>
</div>
```

### Collapsible Section Pattern

```typescript
<div className="border border-[#2a2f36] rounded-lg overflow-hidden">
  <button
    onClick={() => setExpanded(!expanded)}
    className="w-full px-4 py-3 flex items-center justify-between bg-[#161b22] hover:bg-[#1c2128] transition-colors"
  >
    <span className="text-sm font-medium text-[#e6edf3]">Section Title</span>
    <ChevronDown className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`} />
  </button>
  {expanded && (
    <div className="px-4 py-3 border-t border-[#2a2f36] space-y-3">
      {/* Content */}
    </div>
  )}
</div>
```

## Layout Patterns

### Flex Container

```typescript
// Horizontal layout
<div className="flex items-center gap-2">
  {/* Items */}
</div>

// Vertical layout
<div className="flex flex-col gap-3">
  {/* Items */}
</div>

// Space between
<div className="flex items-center justify-between">
  {/* Items */}
</div>
```

### Grid Layout

```typescript
// 2-column grid
<div className="grid grid-cols-2 gap-2">
  {/* Items */}
</div>

// Responsive grid
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
  {/* Items */}
</div>
```

### Sidebar Layout

```typescript
<div className="flex h-screen">
  {/* Sidebar */}
  <div className="w-64 border-r border-[#2a2f36] flex flex-col">
    {/* Content */}
  </div>
  
  {/* Main content */}
  <div className="flex-1 flex flex-col min-h-0">
    {/* Content */}
  </div>
</div>
```

## Responsive Design

### Breakpoints

```
sm: 640px
md: 768px
lg: 1024px
xl: 1280px
2xl: 1536px
```

### Mobile-First Approach

```typescript
// Mobile by default, desktop adjustments
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
  {/* Items */}
</div>

// Hide on mobile, show on desktop
<div className="hidden md:flex">
  {/* Desktop only */}
</div>

// Show on mobile, hide on desktop
<div className="md:hidden">
  {/* Mobile only */}
</div>
```

## Animations & Transitions

### Hover Effects

```typescript
className="hover:bg-[#1c2128] transition-colors"
className="hover:text-white transition-colors"
className="hover:border-[#58a6ff] transition-colors"
```

### Loading Spinner

```typescript
<div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
```

### Pulse Animation

```typescript
<div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
```

### Transitions

```typescript
className="transition-colors"      // Color changes
className="transition-transform"   // Scale, rotate, translate
className="transition-opacity"     // Fade in/out
className="transition-all"         // All properties
```

## Accessibility

### Focus States

```typescript
className="focus:border-[#58a6ff] focus:outline-none"
className="focus:ring-[#58a6ff] focus:ring-1"
```

### Keyboard Navigation

```typescript
// Tab order
tabIndex={0}
tabIndex={-1}  // Skip in tab order

// Keyboard shortcuts
onKeyDown={(e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
    // Handle Ctrl+Enter
  }
}}
```

### ARIA Labels

```typescript
<button aria-label="Close dialog">
  <X className="w-4 h-4" />
</button>

<div role="status" aria-live="polite">
  {/* Status message */}
</div>
```

## Dark Mode Considerations

All colors are designed for dark mode. For future light mode support:

1. Create a light color palette
2. Use CSS variables or Tailwind dark: prefix
3. Test contrast ratios (WCAG AA minimum 4.5:1)
4. Update all color references

## Performance Tips

1. **Use Tailwind classes** instead of inline styles
2. **Avoid unnecessary re-renders** with React.memo
3. **Lazy load modals** and heavy components
4. **Optimize images** and use SVG for icons
5. **Use CSS Grid/Flex** instead of absolute positioning

## Testing Colors

```typescript
// Test color contrast
// Use tools like: https://webaim.org/resources/contrastchecker/

// Verify colors in different contexts
// Test with color blindness simulators
// Ensure readability at different zoom levels
```
