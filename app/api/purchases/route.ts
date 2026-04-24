import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET() {
  try {
    const purchases = await query(
      `SELECT p.*, u.Name as CreatedByName
       FROM Purchases p
       LEFT JOIN Users u ON p.CreatedBy = u.Id
       ORDER BY p.PurchaseDate DESC, p.CreatedAt DESC`
    )
    return NextResponse.json(purchases)
  } catch (error) {
    console.error('Error fetching purchases:', error)
    return NextResponse.json(
      { error: 'Failed to fetch purchases' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      supplierName,
      supplierContact,
      purchaseDate,
      totalAmount,
      taxAmount,
      discountAmount,
      paymentStatus,
      paymentMode,
      notes,
      items,
    } = body

    const id = `PUR${Date.now().toString().slice(-8)}`
    const purchaseNumber = `PUR-${Date.now().toString().slice(-6)}`

    // Insert purchase
    await query(
      `INSERT INTO Purchases (
        Id, PurchaseNumber, SupplierName, SupplierContact, PurchaseDate,
        TotalAmount, TaxAmount, DiscountAmount, PaymentStatus, PaymentMode, Notes
      )
      VALUES (
        @id, @purchaseNumber, @supplierName, @supplierContact, @purchaseDate,
        @totalAmount, @taxAmount, @discountAmount, @paymentStatus, @paymentMode, @notes
      )`,
      {
        id,
        purchaseNumber,
        supplierName,
        supplierContact: supplierContact || '',
        purchaseDate,
        totalAmount: parseFloat(totalAmount),
        taxAmount: parseFloat(taxAmount || 0),
        discountAmount: parseFloat(discountAmount || 0),
        paymentStatus: paymentStatus || 'pending',
        paymentMode: paymentMode || null,
        notes: notes || '',
      }
    )

    // Insert purchase items
    if (items && Array.isArray(items)) {
      for (const item of items) {
        const itemId = `PI${Date.now()}${Math.random().toString(36).substr(2, 5)}`
        await query(
          `INSERT INTO PurchaseItems (
            Id, PurchaseId, ItemName, ItemCode, Category, Quantity, Unit,
            UnitPrice, TotalPrice, ExpiryDate, BatchNumber, Notes
          )
          VALUES (
            @itemId, @purchaseId, @itemName, @itemCode, @category, @quantity, @unit,
            @unitPrice, @totalPrice, @expiryDate, @batchNumber, @notes
          )`,
          {
            itemId,
            purchaseId: id,
            itemName: item.itemName,
            itemCode: item.itemCode || null,
            category: item.category || '',
            quantity: parseFloat(item.quantity),
            unit: item.unit || 'kg',
            unitPrice: parseFloat(item.unitPrice),
            totalPrice: parseFloat(item.totalPrice),
            expiryDate: item.expiryDate || null,
            batchNumber: item.batchNumber || null,
            notes: item.notes || null,
          }
        )
      }
    }

    return NextResponse.json({ success: true, id })
  } catch (error: any) {
    console.error('Error creating purchase:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create purchase' },
      { status: 500 }
    )
  }
}

