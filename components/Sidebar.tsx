'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  LayoutDashboard, 
  Utensils, 
  TrendingUp, 
  ShoppingCart, 
  Users,
  Menu,
  Package,
  FileText,
  Receipt,
  Tag,
  Table,
    ClipboardList  
} from 'lucide-react'
import { clsx } from 'clsx'

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Employees', href: '/employees', icon: Users },
  { name: 'Menu Items', href: '/menu-items', icon: Utensils },
  { name: 'Tables', href: '/table', icon: Table },  
  { name: 'Orders', href: '/order', icon: ClipboardList },
  { name: 'Purchase Items', href: '/purchase-items', icon: Package },
  { name: 'Purchases', href: '/purchases', icon: ShoppingCart },
  { name: 'Expense Types', href: '/expense-types', icon: Tag },
  { name: 'Expenses', href: '/expenses', icon: Receipt },
  { name: 'Sales Reports', href: '/sales-reports', icon: TrendingUp },
  { name: 'Reports', href: '/reports', icon: FileText },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center gap-2">
          {/* <Menu className="h-6 w-6 text-primary-600" /> */}
          <h1 className="text-xl font-bold text-gray-900">Admin Panel</h1>
        </div>
      </div>
      
      <nav className="flex-1 p-4 space-y-1">
        {navigation.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={clsx(
                'flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-gray-700 hover:bg-gray-50'
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.name}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}

