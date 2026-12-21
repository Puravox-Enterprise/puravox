'use client'

import dynamic from 'next/dynamic'

const DevArchitectureScene = dynamic(() => import('./DevArchitectureScene'), {
  ssr: false,
  loading: () => (
    <div
      className="w-full h-[380px] sm:h-[440px] lg:h-[480px] flex items-center justify-center"
      aria-label="Loading 3D architecture visualization"
    >
      <div className="w-14 h-14 rounded-full border-2 border-slate-200 border-t-[#2563EB] animate-spin" />
    </div>
  ),
})

export default function DevArchitectureCanvas() {
  return <DevArchitectureScene />
}
