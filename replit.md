# Circuit Diagram Maker

A modern, web-based circuit diagram maker that solves the component library limitation problem. Users can upload any component image they need, position them on a canvas, draw colored connection lines, and download their completed diagrams.

## Overview

This application allows electronics enthusiasts, engineers, and students to create professional circuit diagrams without being restricted by predefined component libraries. Upload any component image (sensors, microcontrollers, breadboards, etc.) and create custom diagrams.

## Recent Changes

- **October 23, 2025**: Removed database dependencies for Vercel deployment
  - Removed drizzle.config.ts that was causing deployment errors
  - App now runs completely with in-memory storage (no database required)
  - Image upload configured for Vercel Blob storage in production
  - All functionality preserved without database dependencies

- **October 22, 2025**: Initial implementation
  - Created complete frontend with canvas workspace, component library, and line drawing
  - Implemented drag-and-drop component positioning
  - Added multi-color line drawing system
  - Built download functionality with resolution and format options
  - Set up backend API structure for image uploads

## Features

### MVP Features (Completed Frontend)
- Upload custom component images to library
- Drag and drop components onto canvas workspace
- Move and position components freely
- Draw colored connection lines between components
- 8 preset wire colors + custom color picker
- Zoom and pan canvas controls
- Delete components and connections
- Download diagram as PNG/JPG with resolution options
- Transparent background option for exports

### Technical Architecture
- **Frontend**: React + TypeScript with Tailwind CSS
- **Canvas**: Custom HTML5 Canvas implementation with SVG for lines
- **State Management**: React hooks and local state
- **Styling**: Shadcn UI components with custom design system
- **Export**: html2canvas for diagram image generation
- **Backend**: Express.js with Multer for file uploads
- **Storage**: In-memory storage (no database) with Vercel Blob for images in production

## Project Structure

```
client/
├── src/
│   ├── components/
│   │   ├── Toolbar.tsx           # Top toolbar with tool selection
│   │   ├── ColorPicker.tsx       # Wire color selection
│   │   ├── ComponentLibrary.tsx  # Sidebar with component templates
│   │   ├── DiagramCanvas.tsx     # Main canvas workspace
│   │   └── DownloadDialog.tsx    # Export configuration dialog
│   ├── pages/
│   │   └── DiagramMaker.tsx      # Main application page
│   └── App.tsx                   # App router
shared/
└── schema.ts                     # TypeScript types and schemas
server/
├── routes.ts                     # API endpoints (to be implemented)
└── storage.ts                    # In-memory storage interface
```

## User Workflow

1. **Upload Components**: Click upload zone in sidebar to add component images
2. **Add to Canvas**: Drag components from library onto canvas
3. **Position**: Move components by dragging (Select tool)
4. **Draw Connections**: Switch to Draw Line tool, click two points to create wire
5. **Choose Colors**: Use color picker to select wire colors (red, black, blue, etc.)
6. **Delete**: Switch to Delete tool to remove components or connections
7. **Download**: Click Download button, configure settings, and export diagram

## Design System

- **Color Palette**: Dark mode optimized with utility-focused design
- **Typography**: Inter for UI, JetBrains Mono for coordinates
- **Layout**: Fixed 56px toolbar, 280px sidebar, flexible canvas
- **Grid**: 20px grid with subtle dots for precision alignment
- **Interactions**: Minimal animations, smooth transitions

## Keyboard Shortcuts

- `Escape`: Cancel line drawing / Deselect component
- `Delete`: Remove selected component
- `Alt + Drag`: Pan canvas
- Middle mouse drag: Pan canvas

## API Endpoints (In Progress)

- `POST /api/upload` - Upload component image
- Storage for component templates, components, and connections in memory

## Deployment to Vercel

### Prerequisites
This app is configured to work on Vercel with image uploads. Follow these steps:

### 1. Set Up Vercel Blob Storage

**In your Vercel Dashboard:**
1. Go to your project → **Storage** tab
2. Click **Create** → **Blob Store**
3. Choose a name (e.g., "circuit-diagram-images")
4. Select environments: **Production**, **Preview**, and **Development**
5. Click **Create**

The `BLOB_READ_WRITE_TOKEN` environment variable will be automatically added to your project.

### 2. Deploy

```bash
# Install Vercel CLI if you haven't
npm i -g vercel

# Deploy
vercel --prod
```

### 3. Image Upload Behavior

- **On Vercel (Production)**: Images are uploaded to Vercel Blob storage and persist permanently
- **Local Development**: Images are saved to the `uploads/` folder temporarily

### How It Works

The app automatically detects the environment:
- If `BLOB_READ_WRITE_TOKEN` is present → Uses Vercel Blob storage
- Otherwise → Uses local file system (development only)

### Important Notes

- ✅ No database required - uses in-memory storage
- ✅ Component templates reset on server restart (this is expected)
- ✅ Uploaded images persist in Vercel Blob storage
- ✅ All diagram functionality works without a database

## Development

### Local Setup
```bash
npm install
npm run dev
```

The app will run on `http://localhost:5000` with local file storage.

### Building for Production
```bash
npm run build
npm start
```
