import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const expenses = await query(
      `SELECT 
        e.*,
        et.TypeName as expenseTypeName,
        u1.Name as createdByName,
        u2.Name as approvedByName
      FROM Expenses e
      INNER JOIN ExpenseTypes et ON e.ExpenseTypeId = et.Id
      LEFT JOIN Users u1 ON e.CreatedBy = u1.Id
      LEFT JOIN Users u2 ON e.ApprovedBy = u2.Id
      WHERE e.Id = @id`,
      { id: params.id }
    )

    if (expenses.length === 0) {
      return NextResponse.json({ error: 'Expense not found' }, { status: 404 })
    }

    return NextResponse.json(expenses[0])
  } catch (error) {
    console.error('Error fetching expense:', error)
    return NextResponse.json(
      { error: 'Failed to fetch expense' },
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
    const {
      expenseTypeId,
      expenseDate,
      amount,
      description,
      vendorName,
      paymentMode,
      receiptNumber,
      receiptImageUrl,
      status,
    } = body

    // If status is being changed to approved, set approved by and date
    const currentExpense = await query('SELECT Status FROM Expenses WHERE Id = @id', { id: params.id })
    const wasApproved = currentExpense[0]?.Status === 'approved'
    const isNowApproved = status === 'approved' && !wasApproved

    let updateQuery = `UPDATE Expenses 
       SET ExpenseTypeId = @expenseTypeId,
           ExpenseDate = @expenseDate,
           Amount = @amount,
           Description = @description,
           VendorName = @vendorName,
           PaymentMode = @paymentMode,
           ReceiptNumber = @receiptNumber,
           ReceiptImageUrl = @receiptImageUrl,
           Status = @status,
           UpdatedAt = GETDATE()`

    const updateParams: any = {
      id: params.id,
      expenseTypeId,
      expenseDate,
      amount: parseFloat(amount),
      description: description || '',
      vendorName: vendorName || '',
      paymentMode: paymentMode || 'cash',
      receiptNumber: receiptNumber || '',
      receiptImageUrl: receiptImageUrl || '',
      status: status || 'pending',
    }

    if (isNowApproved) {
      updateQuery += ', ApprovedBy = @approvedBy, ApprovedAt = GETDATE()'
      updateParams.approvedBy = null // TODO: Get from session/auth
    }

    updateQuery += ' WHERE Id = @id'

    await query(updateQuery, updateParams)

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Error updating expense:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to update expense' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await query('DELETE FROM Expenses WHERE Id = @id', {
      id: params.id,
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting expense:', error)
    return NextResponse.json(
      { error: 'Failed to delete expense' },
      { status: 500 }
    )
  }
}

