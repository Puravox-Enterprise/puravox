'use client'

import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

export default function DevArchitectureScene() {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [webglSupported, setWebglSupported] = useState(true)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    // Safe WebGL support check
    const testCanvas = document.createElement('canvas')
    const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl')
    if (!gl) {
      setWebglSupported(false)
      return
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const width = container.clientWidth || 520
    const height = container.clientHeight || 440

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100)
    camera.position.set(0, 0.2, 6.2)

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(width, height)
    container.appendChild(renderer.domElement)

    // Bright Daylight Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 1.45)
    scene.add(hemiLight)

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0)
    keyLight.position.set(4, 6, 5)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0x2563eb, 1.1)
    rimLight.position.set(-5, 2.5, -4)
    scene.add(rimLight)

    const fillLight = new THREE.PointLight(0x0d9488, 1.5, 16)
    fillLight.position.set(3.2, -2.2, 3.5)
    scene.add(fillLight)

    // Root Group for Pointer Parallax
    const rootGroup = new THREE.Group()
    scene.add(rootGroup)

    const disposables: Array<{ dispose: () => void }> = []

    // 1. Sculpted Faceted Crystalline Architectural Core
    const crystalGeo = new THREE.IcosahedronGeometry(0.92, 0)
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: 0x2563eb,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.14,
      metalness: 0.15,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      flatShading: true,
      transparent: true,
      opacity: 0.92,
    })
    const crystalCore = new THREE.Mesh(crystalGeo, crystalMat)
    rootGroup.add(crystalCore)
    disposables.push(crystalGeo, crystalMat)

    // Inner glowing octahedron kernel
    const innerGeo = new THREE.OctahedronGeometry(0.52, 0)
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0x0d9488,
      emissive: 0x14b8a6,
      emissiveIntensity: 0.45,
      metalness: 0.35,
      roughness: 0.25,
    })
    const innerCore = new THREE.Mesh(innerGeo, innerMat)
    rootGroup.add(innerCore)
    disposables.push(innerGeo, innerMat)

    // Precision wireframe cage around core
    const cageGeo = new THREE.IcosahedronGeometry(1.16, 0)
    const cageMat = new THREE.MeshBasicMaterial({
      color: 0x4f46e5,
      wireframe: true,
      transparent: true,
      opacity: 0.28,
    })
    const cageMesh = new THREE.Mesh(cageGeo, cageMat)
    rootGroup.add(cageMesh)
    disposables.push(cageGeo, cageMat)

    // 2. Multi-Ring Precision Orbital Assembly (tilted beveled tube rings)
    const ringOuterGeo = new THREE.TorusGeometry(2.15, 0.022, 20, 128)
    const ringOuterMat = new THREE.MeshPhysicalMaterial({
      color: 0x94a3b8,
      metalness: 0.72,
      roughness: 0.22,
      clearcoat: 0.8,
    })
    const ringOuter = new THREE.Mesh(ringOuterGeo, ringOuterMat)
    ringOuter.rotation.set(Math.PI / 2.6, 0.35, 0)
    rootGroup.add(ringOuter)
    disposables.push(ringOuterGeo, ringOuterMat)

    const ringMidGeo = new THREE.TorusGeometry(1.78, 0.018, 20, 128)
    const ringMidMat = new THREE.MeshPhysicalMaterial({
      color: 0x2563eb,
      metalness: 0.5,
      roughness: 0.22,
      clearcoat: 0.9,
      transparent: true,
      opacity: 0.85,
    })
    const ringMid = new THREE.Mesh(ringMidGeo, ringMidMat)
    ringMid.rotation.set(-Math.PI / 3.1, -0.45, 0.2)
    rootGroup.add(ringMid)
    disposables.push(ringMidGeo, ringMidMat)

    const ringInnerGeo = new THREE.TorusGeometry(1.45, 0.015, 18, 112)
    const ringInnerMat = new THREE.MeshPhysicalMaterial({
      color: 0x0d9488,
      metalness: 0.45,
      roughness: 0.25,
      clearcoat: 0.8,
      transparent: true,
      opacity: 0.82,
    })
    const ringInner = new THREE.Mesh(ringInnerGeo, ringInnerMat)
    ringInner.rotation.set(Math.PI / 5.5, 0.75, -0.3)
    rootGroup.add(ringInner)
    disposables.push(ringInnerGeo, ringInnerMat)

    // 3. Balanced Constellation of Node Spheres & Radial Connectors
    const nodeCoords: Array<[number, number, number]> = [
      [1.95, 0.75, 0.45],
      [-1.95, -0.65, 0.55],
      [0.65, 1.75, -0.75],
      [-0.75, -1.72, -0.65],
      [1.35, -1.25, -0.85],
      [-1.45, 1.2, 0.7],
      [0.15, 0.85, 1.85],
      [-0.25, -0.95, -1.8],
    ]

    const nodeGeo = new THREE.SphereGeometry(0.068, 16, 16)
    const nodeBlueMat = new THREE.MeshPhysicalMaterial({
      color: 0x2563eb,
      metalness: 0.3,
      roughness: 0.2,
      clearcoat: 0.9,
    })
    const nodeTealMat = new THREE.MeshPhysicalMaterial({
      color: 0x0d9488,
      metalness: 0.3,
      roughness: 0.2,
      clearcoat: 0.9,
    })
    disposables.push(nodeGeo, nodeBlueMat, nodeTealMat)

    const constellationGroup = new THREE.Group()
    rootGroup.add(constellationGroup)

    const linePositions: number[] = []
    nodeCoords.forEach(([x, y, z], idx) => {
      const node = new THREE.Mesh(nodeGeo, idx % 2 === 0 ? nodeBlueMat : nodeTealMat)
      node.position.set(x, y, z)
      constellationGroup.add(node)

      // Connect each node toward the outer cage boundary
      linePositions.push(x * 0.52, y * 0.52, z * 0.52, x, y, z)
    })

    const connectorGeo = new THREE.BufferGeometry()
    connectorGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3))
    const connectorMat = new THREE.LineBasicMaterial({
      color: 0x64748b,
      transparent: true,
      opacity: 0.35,
    })
    const connectors = new THREE.LineSegments(connectorGeo, connectorMat)
    constellationGroup.add(connectors)
    disposables.push(connectorGeo, connectorMat)

    // Pointer parallax (no heap allocations in animation loop)
    let targetX = 0.2
    let targetY = 0.08
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect()
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1
      targetX = nx * 0.42
      targetY = ny * 0.22
    }
    container.addEventListener('pointermove', onPointerMove, { passive: true })

    // Resize handling
    const handleResize = () => {
      if (!container) return
      const w = container.clientWidth || 520
      const h = container.clientHeight || 440
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    const resizeObserver = new ResizeObserver(handleResize)
    resizeObserver.observe(container)

    let frameId = 0
    const clock = new THREE.Clock()

    const animate = () => {
      const elapsed = clock.getElapsedTime()

      if (!reducedMotion) {
        crystalCore.rotation.y = elapsed * 0.26
        crystalCore.rotation.x = Math.sin(elapsed * 0.4) * 0.18
        innerCore.rotation.y = -elapsed * 0.42
        cageMesh.rotation.y = -elapsed * 0.16
        cageMesh.rotation.z = elapsed * 0.1

        ringOuter.rotation.z = elapsed * 0.18
        ringMid.rotation.z = -elapsed * 0.24
        ringInner.rotation.z = elapsed * 0.3
        constellationGroup.rotation.y = elapsed * 0.1

        rootGroup.rotation.y += (targetX + Math.sin(elapsed * 0.22) * 0.2 - rootGroup.rotation.y) * 0.04
        rootGroup.rotation.x += (targetY - rootGroup.rotation.x) * 0.04
      }

      renderer.render(scene, camera)
      if (!reducedMotion) {
        frameId = requestAnimationFrame(animate)
      }
    }

    animate()

    return () => {
      cancelAnimationFrame(frameId)
      container.removeEventListener('pointermove', onPointerMove)
      resizeObserver.disconnect()
      disposables.forEach((d) => d.dispose())
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  return (
    <div className="relative w-full h-[380px] sm:h-[440px] lg:h-[480px]">
      {webglSupported ? (
        <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center rounded-3xl bg-white/80 backdrop-blur-xl border border-slate-200/80 shadow-[0_12px_32px_-8px_rgba(15,23,42,0.08)]">
          <div className="w-24 h-24 rounded-full border-2 border-[#2563EB]/30 flex items-center justify-center mb-4">
            <div className="w-10 h-10 rounded-lg bg-[#2563EB] rotate-45 shadow-md" />
          </div>
          <p className="font-display font-semibold text-sm text-[#0F172A]">
            Puravox Spatial Systems Architecture
          </p>
          <p className="text-xs text-slate-600 mt-1">
            Next.js 15 &bull; PostgreSQL RLS &bull; AI Systems
          </p>
        </div>
      )}
    </div>
  )
}
