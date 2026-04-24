'use client'

import React, { useEffect } from 'react'

interface AlertProps {
  message: string
  type?: 'success' | 'error'
  onClose: () => void
  duration?: number
}

const Alert: React.FC<AlertProps> = ({
  message,
  type = 'success',
  onClose,
  duration = 3000,
}) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose()
    }, duration)
    return () => clearTimeout(timer)
  }, [duration, onClose])

  const bgColor = type === 'success' ? 'bg-green-500' : 'bg-red-500'

  return (
    <div className={`fixed top-5 right-5 px-4 py-3 rounded shadow-lg text-white ${bgColor} z-50`}>
      {message}
    </div>
  )
}

export default Alert
