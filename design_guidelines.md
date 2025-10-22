# Circuit Diagram Maker - Design Guidelines

## Design Approach: Utility-Focused System Design

**Selected Approach**: Design System inspired by Figma, Excalidraw, and Linear - optimized for precision, clarity, and productivity in technical diagram creation.

**Rationale**: This is a utility-focused productivity tool where efficiency, learnability, and precision are paramount. Users need clean visual hierarchy, clear tools access, and unobstructed workspace.

---

## Core Design Elements

### A. Color Palette

**Dark Mode (Primary)**
- Background Canvas: 220 15% 12% (deep slate)
- UI Background: 220 15% 8% (darker slate for panels)
- Canvas Grid: 220 10% 20% (subtle grid lines)
- Component Border: 220 10% 30% (component outlines)
- Text Primary: 0 0% 95%
- Text Secondary: 220 5% 65%
- Primary Accent: 210 100% 60% (bright blue for selected tools)
- Success: 142 70% 50% (line drawing mode active)
- Warning: 38 92% 50% (delete actions)

**Light Mode (Secondary)**
- Background Canvas: 0 0% 98%
- UI Background: 0 0% 100%
- Canvas Grid: 220 10% 85%
- Component Border: 220 10% 70%
- Text Primary: 220 15% 15%
- Text Secondary: 220 5% 45%
- Primary Accent: 210 100% 50%

### B. Typography

**Fonts**: 
- Primary: Inter (via Google Fonts) - clean, modern, excellent readability
- Monospace: JetBrains Mono - for coordinates, measurements, technical data

**Hierarchy**:
- Tool Labels: 14px, medium weight
- Panel Headers: 16px, semibold
- Component Names: 12px, regular
- Status Text: 13px, regular
- Tooltips: 12px, medium

### C. Layout System

**Spacing Units**: Use Tailwind units of 1, 2, 3, 4, 6, 8, 12 for consistent rhythm
- Toolbar padding: p-3
- Panel spacing: p-4, gap-4
- Component cards: p-3
- Button padding: px-4 py-2
- Canvas margins: m-0 (full bleed)

**Grid Structure**:
- Main canvas: Flex-1 with grid overlay
- Left sidebar: Fixed 280px width
- Top toolbar: Fixed 56px height
- Right properties panel: 320px (when active)

### D. Component Library

**Primary UI Elements**:

1. **Top Toolbar**
   - Logo/title (left)
   - Tool buttons (center): Upload Component, Draw Line, Select/Move, Delete
   - Download button (right) with icon
   - Each tool has icon + label, 40px height touch targets
   - Active tool: primary accent background with subtle shadow

2. **Left Sidebar - Component Library**
   - Header: "Components" with count badge
   - Upload zone: Dashed border, icon + text, hover highlight
   - Component cards: Grid layout
     - Thumbnail preview (80x80px)
     - Component name (editable)
     - Delete icon (top-right on hover)
     - Drag handle indicator
   - Scroll container with custom scrollbar styling

3. **Main Canvas**
   - Grid background: Dots or subtle lines every 20px
   - Infinite scroll/pan with mouse drag
   - Zoom controls (bottom-right): +/- buttons, reset
   - Coordinate display (bottom-left): Shows cursor position

4. **Component on Canvas**
   - Draggable with visual feedback
   - Selection state: Blue border (2px), resize handles (8x8px squares)
   - Connection points: Circles (12px diameter) on edges, visible on hover
   - Shadow on drag: drop-shadow(0 4px 12px rgba(0,0,0,0.3))

5. **Line Drawing System**
   - Click first connection point (highlights)
   - Rubber-band line follows cursor
   - Click second connection point to complete
   - Lines: 3px width, smooth curves (use quadratic bezier)
   - Color picker: Palette of 8 common wire colors (red, black, blue, green, yellow, white, orange, brown)
   - Custom color option with hex input

6. **Download Panel**
   - Format options: PNG (default), JPG, SVG
   - Resolution slider: 1x to 4x
   - White/Transparent background toggle
   - File name input
   - Download button: Primary style, full width

**Forms & Inputs**:
- Text inputs: Border 1px, rounded-md, focus ring primary accent
- Color swatches: 32x32px circles with border, active state ring
- Buttons: Rounded-lg, medium weight text, icon + label
- Checkboxes/toggles: Consistent with primary accent color

**Data Displays**:
- Component count badge: Small, rounded-full, primary background
- Status indicators: Colored dot + text (e.g., "Line Mode Active")
- Tooltips: Dark background, white text, rounded-md, small arrow

**Overlays**:
- Confirmation dialogs: Centered card, blur backdrop
- Context menus: Dropdown style, subtle shadow, rounded corners
- Welcome tour (first use): Spotlight effect on features

### E. Animations

**Essential Only**:
- Tool activation: 150ms ease-in-out scale and background transition
- Component drag: Transform with 0ms transition (immediate)
- Line drawing: Smooth path animation (200ms)
- Panel slide: 250ms ease-out for sidebar collapse
- Hover states: 100ms transitions for borders/shadows
- NO distracting decorative animations

---

## Layout Specifications

**Application Shell**:
```
┌─────────────────────────────────────────────┐
│ Top Toolbar (56px fixed)                    │
├──────────┬──────────────────────────────────┤
│          │                                   │
│ Sidebar  │  Main Canvas (flex-1)            │
│ (280px)  │  - Grid background               │
│          │  - Components & lines            │
│ - Upload │  - Zoom/pan controls             │
│ - Library│                                   │
│          │                                   │
└──────────┴──────────────────────────────────┘
```

**Responsive Breakpoints**:
- Desktop (1024px+): Full layout as above
- Tablet (768px-1023px): Collapsible sidebar, overlay mode
- Mobile (< 768px): Single column, drawer navigation, simplified tools

---

## Accessibility & Interactions

- Keyboard shortcuts: Arrow keys (pan), +/- (zoom), Del (delete), Esc (cancel line)
- Touch-friendly targets: Minimum 44x44px for all interactive elements
- High contrast mode support with increased border weights
- Screen reader labels for all tools and actions
- Focus indicators: 2px primary accent ring with offset

---

## Images

**No hero images needed** - this is a utility application focused on the workspace.

**Icon Usage**: Use Heroicons (outline style) for all toolbar and UI icons via CDN. Icons should be 20-24px size, consistent stroke weight.