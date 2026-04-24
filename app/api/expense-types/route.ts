import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET() {
  try {
    const expenseTypes = await query(
      'SELECT * FROM ExpenseTypes WHERE IsActive = 1 ORDER BY Category, TypeName'
    )
    return NextResponse.json(expenseTypes)
  } catch (error) {
    console.error('Error fetching expense types:', error)
    return NextResponse.json(
      { error: 'Failed to fetch expense types' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { typeName, description, category, isActive } = body

    // Check if type name already exists
    const existing = await query(
      'SELECT Id FROM ExpenseTypes WHERE TypeName = @typeName',
      { typeName }
    )

    if (existing.length > 0) {
      return NextResponse.json(
        { error: 'Expense type name already exists' },
        { status: 400 }
      )
    }

    const id = `ET${Date.now().toString().slice(-6)}`

    await query(
      `INSERT INTO ExpenseTypes (Id, TypeName, Description, Category, IsActive)
       VALUES (@id, @typeName, @description, @category, @isActive)`,
      {
        id,
        typeName,
        description: description || '',
        category: category || 'Other',
        isActive: isActive !== false,
      }
    )

    return NextResponse.json({ success: true, id })
  } catch (error: any) {
    console.error('Error creating expense type:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create expense type' },
      { status: 500 }
    )
  }
}

