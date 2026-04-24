import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'
import * as crypto from 'crypto'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const employees = await query(
      'SELECT Id, Name, EmployeeId, MobileNumber, Email, Role, IsActive, CreatedAt, UpdatedAt FROM Users WHERE Id = @id',
      { id: params.id }
    )

    if (employees.length === 0) {
      return NextResponse.json({ error: 'Employee not found' }, { status: 404 })
    }

    return NextResponse.json(employees[0])
  } catch (error) {
    console.error('Error fetching employee:', error)
    return NextResponse.json(
      { error: 'Failed to fetch employee' },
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
    const { name, mobileNumber, email, role, password, isActive } = body

    let updateQuery = `UPDATE Users 
       SET Name = @name, MobileNumber = @mobileNumber, Email = @email,
           Role = @role, IsActive = @isActive, UpdatedAt = GETDATE()`

    const updateParams: any = {
      id: params.id,
      name,
      mobileNumber,
      email: email || '',
      role,
      isActive: isActive !== false,
    }

    // Only update password if provided
    if (password && password.trim() !== '') {
      const passwordHash = crypto.createHash('sha256').update(password).digest('hex')
      updateQuery += ', PasswordHash = @passwordHash'
      updateParams.passwordHash = passwordHash
    }

    updateQuery += ' WHERE Id = @id'

    await query(updateQuery, updateParams)

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Error updating employee:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to update employee' },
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
    await query('UPDATE Users SET IsActive = 0, UpdatedAt = GETDATE() WHERE Id = @id', {
      id: params.id,
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deactivating employee:', error)
    return NextResponse.json(
      { error: 'Failed to deactivate employee' },
      { status: 500 }
    )
  }
}

