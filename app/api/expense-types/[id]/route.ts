import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const types = await query(
      'SELECT * FROM ExpenseTypes WHERE Id = @id',
      { id: params.id }
    )

    if (types.length === 0) {
      return NextResponse.json({ error: 'Expense type not found' }, { status: 404 })
    }

    return NextResponse.json(types[0])
  } catch (error) {
    console.error('Error fetching expense type:', error)
    return NextResponse.json(
      { error: 'Failed to fetch expense type' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { typeName, description, category, isActive } = body

    // Check if type name already exists (excluding current)
    const existing = await query(
      'SELECT Id FROM ExpenseTypes WHERE TypeName = @typeName AND Id != @id',
      { typeName, id: params.id }
    )

    if (existing.length > 0) {
      return NextResponse.json(
        { error: 'Expense type name already exists' },
        { status: 400 }
      )
    }

    await query(
      `UPDATE ExpenseTypes 
       SET TypeName = @typeName,
           Description = @description,
           Category = @category,
           IsActive = @isActive,
           UpdatedAt = GETDATE()
       WHERE Id = @id`,
      {
        id: params.id,
        typeName,
        description: description || '',
        category: category || 'Other',
        isActive: isActive !== false,
      }
    )

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Error updating expense type:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to update expense type' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Soft delete - set IsActive to 0
    await query(
      'UPDATE ExpenseTypes SET IsActive = 0, UpdatedAt = GETDATE() WHERE Id = @id',
      { id: params.id }
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deactivating expense type:', error)
    return NextResponse.json(
      { error: 'Failed to deactivate expense type' },
      { status: 500 }
    )
  }
}

