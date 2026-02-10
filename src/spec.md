# Invoice Management Application

## Overview
A simplified invoice generation and management application that allows users to create, manage, and export professional invoices with a modern glass morphism design system.

## Core Features

### Invoice Creation
- Form to input invoice details:
  - Client name and contact information
  - Invoice number (auto-generated or manual)
  - Invoice date
  - Items/services with description, quantity, and rate
  - Tax percentage
- Add/remove multiple line items dynamically
- Real-time calculation of subtotal, tax amount, and total

### Invoice Management
- Dashboard displaying list of all saved invoices
- View individual invoice details
- Edit existing invoices
- Delete invoices
- Search and filter invoices by client name or invoice number

### Calculations
- Automatic computation of:
  - Line item totals (quantity × rate)
  - Subtotal (sum of all line items)
  - Tax amount (subtotal × tax percentage)
  - Final total amount due

### PDF Export
- Generate professional PDF invoices
- Download invoices as PDF files
- Clean, printable invoice layout with company branding area

### Data Persistence
- Backend stores all invoice data including:
  - Invoice metadata (number, date, client info)
  - Line items with descriptions, quantities, and rates
  - Tax information and calculated totals
- Retrieve user's invoice history
- Update existing invoice records

## User Interface Design System

### Glass Morphism Theme
- Translucent frosted glass panels with backdrop blur effects
- Harmonious pastel and neutral color palette featuring light gray, silver, white, and subtle accent glows
- Blurred backgrounds with smooth transparency layers
- Consistent glass-effect styling with refined depth and visual hierarchy
- Smooth hover transitions and interactive glass surface effects
- Professional glass morphism aesthetics throughout the application

### Typography
- Modern sans-serif font (Inter or Poppins) optimized for readability over translucent surfaces
- Enhanced text contrast and shadows for clarity on glass backgrounds
- Clean, readable text hierarchy with appropriate weight adjustments
- Balanced padding and margins for elegant glass panel layouts

### Component Styling
- LoginPage with frosted glass login form and blurred background
- Dashboard with translucent glass cards featuring backdrop blur and subtle shadows
- InvoiceList with glass morphism table design and consistent frosted styling
- InvoiceForm with translucent input fields and glass-effect buttons
- InvoiceDetail with professional glass panel layout and enhanced typography
- Header with modern glass navigation bar and frosted branding area
- Modals with frosted glass design, backdrop blur, and refined spacing
- Cohesive glass morphism effects and alignment across all components

### Interactive Elements
- Buttons with glass morphism effects, consistent radius, and smooth hover transitions
- Tables with translucent glass styling and enhanced data presentation
- Glass-effect modals with backdrop blur and proper depth layering
- All elements following the refined glass morphism design system with subtle accent glows

### Responsive Design
- Mobile-first approach with adaptive glass morphism aesthetics
- Accessible design patterns optimized for translucent surfaces
- Smooth animations and transitions that respect user preferences
- Global CSS utilities for consistent glass morphism styling and effects

## Backend Operations
- Create new invoice records
- Retrieve all invoices for a user
- Retrieve specific invoice by ID
- Update existing invoice data
- Delete invoice records
- Generate PDF content for export
