import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const purchases = await query(
      `SELECT p.*, u.Name as CreatedByName
       FROM Purchases p
       LEFT JOIN Users u ON p.CreatedBy = u.Id
       WHERE p.Id = @id`,
      { id: params.id }
    )

    if (purchases.length === 0) {
      return NextResponse.json({ error: 'Purchase not found' }, { status: 404 })
    }

    const items = await query(
      'SELECT * FROM PurchaseItems WHERE PurchaseId = @id',
      { id: params.id }
    )

    return NextResponse.json({ ...purchases[0], items })
  } catch (error) {
    console.error('Error fetching purchase:', error)
    return NextResponse.json(
      { error: 'Failed to fetch purchase' },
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

    // Update purchase
    await query(
      `UPDATE Purchases 
       SET SupplierName = @supplierName,
           SupplierContact = @supplierContact,
           PurchaseDate = @purchaseDate,
           TotalAmount = @totalAmount,
           TaxAmount = @taxAmount,
           DiscountAmount = @discountAmount,
           PaymentStatus = @paymentStatus,
           PaymentMode = @paymentMode,
           Notes = @notes,
           UpdatedAt = GETDATE()
       WHERE Id = @id`,
      {
        id: params.id,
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

    // Delete existing items and insert new ones
    await query('DELETE FROM PurchaseItems WHERE PurchaseId = @id', {
      id: params.id,
    })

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
            purchaseId: params.id,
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

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Error updating purchase:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to update purchase' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await query('DELETE FROM Purchases WHERE Id = @id', {
      id: params.id,
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting purchase:', error)
    return NextResponse.json(
      { error: 'Failed to delete purchase' },
      { status: 500 }
    )
  }
}

