'use client'

import OrderForm from '@/components/OrderForm'

interface PageProps {
  params: {
    id: string
  }
}

export default function OrderDetailsPage({ params }: PageProps) {
  return <OrderForm orderId={params.id} />
}
