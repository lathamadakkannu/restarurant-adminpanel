import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'
import * as crypto from 'crypto'

export async function GET() {
  try {
    const employees = await query(
      'SELECT Id, Name, EmployeeId, MobileNumber, Email, Role, IsActive, CreatedAt, UpdatedAt FROM Users ORDER BY CreatedAt DESC'
    )
    return NextResponse.json(employees)
  } catch (error) {
    console.error('Error fetching employees:', error)
    return NextResponse.json(
      { error: 'Failed to fetch employees' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, employeeId, mobileNumber, email, role, password, isActive } = body

    // Check if employee ID already exists
    const existing = await query('SELECT Id FROM Users WHERE EmployeeId = @employeeId', {
      employeeId,
    })

    if (existing.length > 0) {
      return NextResponse.json(
        { error: 'Employee ID already exists' },
        { status: 400 }
      )
    }

    const id = `U${Date.now().toString().slice(-6)}`
    
    // Hash password (simple hash - in production, use bcrypt)
    const passwordHash = password
      ? crypto.createHash('sha256').update(password).digest('hex')
      : null

    await query(
      `INSERT INTO Users (Id, Name, EmployeeId, MobileNumber, Email, Role, PasswordHash, IsActive)
       VALUES (@id, @name, @employeeId, @mobileNumber, @email, @role, @passwordHash, @isActive)`,
      {
        id,
        name,
        employeeId,
        mobileNumber,
        email: email || '',
        role,
        passwordHash,
        isActive: isActive !== false,
      }
    )

    return NextResponse.json({ success: true, id })
  } catch (error: any) {
    console.error('Error creating employee:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create employee' },
      { status: 500 }
    )
  }
}

