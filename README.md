# Restaurant Admin Panel

A modern admin panel built with Next.js, React, and TypeScript for managing restaurant operations.

## Features

- **Menu Items Management**: Add, edit, and manage menu items with categories, pricing, and availability
- **Sales Reports**: View sales data with charts and date range filters
- **Purchase Management**: Track purchases and inventory with supplier details
- **Employee Management**: Manage restaurant staff with roles and permissions
- **Dashboard**: Overview of key metrics and statistics

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Forms**: React Hook Form
- **Database**: MS SQL Server
- **Icons**: Lucide React

## Prerequisites

- Node.js 18+ and npm
- MS SQL Server with RestaurantDB database
- Database tables created (run scripts from `../dbscript/`)

## Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your database credentials:
   ```env
   DB_SERVER=localhost
   DB_DATABASE=RestaurantDB
   DB_USER=sa
   DB_PASSWORD=your_password
   DB_PORT=1433
   ```

3. **Run database scripts** (if not already done)
   - Run `../dbscript/01_create_tables.sql`
   - Run `../dbscript/05_add_purchases_table.sql` (for purchases feature)

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Open browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
admin-panel/
├── app/
│   ├── api/              # API routes
│   │   ├── dashboard/     # Dashboard stats
│   │   ├── menu-items/    # Menu items CRUD
│   │   ├── purchases/     # Purchases CRUD
│   │   ├── employees/     # Employees CRUD
│   │   └── sales-reports/ # Sales reports
│   ├── menu-items/        # Menu items page
│   ├── purchases/         # Purchases page
│   ├── employees/          # Employees page
│   ├── sales-reports/      # Sales reports page
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Dashboard
├── components/             # React components
│   ├── Sidebar.tsx
│   ├── Dashboard.tsx
│   ├── MenuItemsList.tsx
│   ├── MenuItemForm.tsx
│   ├── PurchasesList.tsx
│   ├── PurchaseForm.tsx
│   ├── EmployeesList.tsx
│   ├── EmployeeForm.tsx
│   └── SalesReportChart.tsx
├── lib/
│   └── db.ts              # Database connection utility
└── package.json
```

## API Routes

### Menu Items
- `GET /api/menu-items` - Get all menu items
- `POST /api/menu-items` - Create menu item
- `GET /api/menu-items/[id]` - Get menu item
- `PUT /api/menu-items/[id]` - Update menu item
- `DELETE /api/menu-items/[id]` - Delete menu item

### Purchases
- `GET /api/purchases` - Get all purchases
- `POST /api/purchases` - Create purchase
- `GET /api/purchases/[id]` - Get purchase with items
- `PUT /api/purchases/[id]` - Update purchase
- `DELETE /api/purchases/[id]` - Delete purchase

### Employees
- `GET /api/employees` - Get all employees
- `POST /api/employees` - Create employee
- `GET /api/employees/[id]` - Get employee
- `PUT /api/employees/[id]` - Update employee
- `DELETE /api/employees/[id]` - Deactivate employee

### Sales Reports
- `GET /api/sales-reports?startDate=&endDate=` - Get sales data

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics

## Features Details

### Menu Items
- Add/edit menu items with categories (Starters, Main Course, Breads, Desserts, Beverages)
- Set pricing, availability, and kitchen sections
- Veg/Non-Veg classification
- Search and filter capabilities

### Sales Reports
- Date range filtering
- Visual charts (Bar chart)
- Separate tracking for Dine-In and Parcel sales
- Total sales calculation

### Purchases
- Track supplier purchases
- Multiple items per purchase
- Tax and discount calculations
- Payment status tracking
- Payment mode selection

### Employees
- Add/edit employees with roles
- Role-based access (Waiter, Cashier, Manager, Admin, Kitchen)
- Active/Inactive status
- Employee ID management

## Building for Production

```bash
npm run build
npm start
```

## Environment Variables

- `DB_SERVER`: SQL Server hostname
- `DB_DATABASE`: Database name
- `DB_USER`: Database username
- `DB_PASSWORD`: Database password
- `DB_PORT`: Database port (default: 1433)

## Notes

- Password hashing uses SHA-256 (for production, use bcrypt)
- Soft delete for menu items and employees (sets IsActive = 0)
- All monetary values stored as DECIMAL(18, 2)
- Date handling uses ISO format

## Support

For issues or questions, refer to the main project documentation.

