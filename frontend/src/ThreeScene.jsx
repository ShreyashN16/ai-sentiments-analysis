import { useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { MeshDistortMaterial, Sphere, Stars, OrbitControls } from '@react-three/drei'

function AnimatedSphere({ mood }) {
    const meshRef = useRef()

    useFrame((state) => {
        const t = state.clock.getElapsedTime()
        meshRef.current.rotation.x = t * 0.2
        meshRef.current.rotation.y = t * 0.3

        // Pulse effect based on time
        const scale = 1 + Math.sin(t * 1.5) * 0.1
        meshRef.current.scale.set(scale, scale, scale)
    })

    // Choose color based on "mood" or state
    const getColor = () => {
        if (mood === 'calm') return '#00ffff'
        if (mood === 'intense') return '#ff0055'
        if (mood === 'thinking') return '#bd00ff'
        return '#00ffff' // default
    }

    return (
        <Sphere args={[1, 100, 200]} scale={2} ref={meshRef}>
            <MeshDistortMaterial
                color={getColor()}
                attach="material"
                distort={0.4}
                speed={2}
                roughness={0.2}
                metalness={0.8}
            />
        </Sphere>
    )
}

export default function ThreeScene({ mood = 'calm', className }) {
    return (
        <div className={`w-full h-full absolute inset-0 -z-10 ${className}`}>
            <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} intensity={1} color="#ff00ff" />
                <pointLight position={[-10, -10, -10]} intensity={1} color="#00ffff" />
                <AnimatedSphere mood={mood} />
                <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
                <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.5} />
            </Canvas>
        </div>
    )
}
