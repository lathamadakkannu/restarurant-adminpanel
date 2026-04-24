import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get('status')
    const typeId = searchParams.get('typeId')

    let sqlQuery = `
      SELECT 
        e.*,
        et.TypeName as expenseTypeName,
        u1.Name as createdByName,
        u2.Name as approvedByName
      FROM Expenses e
      INNER JOIN ExpenseTypes et ON e.ExpenseTypeId = et.Id
      LEFT JOIN Users u1 ON e.CreatedBy = u1.Id
      LEFT JOIN Users u2 ON e.ApprovedBy = u2.Id
      WHERE 1=1
    `

    const params: any = {}

    if (status && status !== 'all') {
      sqlQuery += ' AND e.Status = @status'
      params.status = status
    }

    if (typeId && typeId !== 'all') {
      sqlQuery += ' AND e.ExpenseTypeId = @typeId'
      params.typeId = typeId
    }

    sqlQuery += ' ORDER BY e.ExpenseDate DESC, e.CreatedAt DESC'

    const expenses = await query(sqlQuery, params)
    return NextResponse.json(expenses)
  } catch (error) {
    console.error('Error fetching expenses:', error)
    return NextResponse.json(
      { error: 'Failed to fetch expenses' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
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

    const id = `EXP${Date.now().toString().slice(-8)}`
    const expenseNumber = `EXP-${Date.now().toString().slice(-6)}`

    await query(
      `INSERT INTO Expenses (
        Id, ExpenseNumber, ExpenseTypeId, ExpenseDate, Amount,
        Description, VendorName, PaymentMode, ReceiptNumber,
        ReceiptImageUrl, Status, CreatedBy
      )
      VALUES (
        @id, @expenseNumber, @expenseTypeId, @expenseDate, @amount,
        @description, @vendorName, @paymentMode, @receiptNumber,
        @receiptImageUrl, @status, @createdBy
      )`,
      {
        id,
        expenseNumber,
        expenseTypeId,
        expenseDate,
        amount: parseFloat(amount),
        description: description || '',
        vendorName: vendorName || '',
        paymentMode: paymentMode || 'cash',
        receiptNumber: receiptNumber || '',
        receiptImageUrl: receiptImageUrl || '',
        status: status || 'pending',
        createdBy: null, // TODO: Get from session/auth
      }
    )

    return NextResponse.json({ success: true, id })
  } catch (error: any) {
    console.error('Error creating expense:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create expense' },
      { status: 500 }
    )
  }
}

