'use client'

import dynamic from 'next/dynamic'

// SSRを無効化してクライアントサイドのみでレンダリング
const CesiumViewer = dynamic(() => import('@/components/CesiumViewer'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-screen flex items-center justify-center bg-gray-100">
      <p className="text-gray-600">Loading Cesium Viewer...</p>
    </div>
  ),
})

export default function Home() {
  return (
    <main className="w-full h-screen">
      <CesiumViewer />
    </main>
  )
}
