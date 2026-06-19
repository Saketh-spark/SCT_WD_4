'use client'

import React from 'react'

export const Background: React.FC = () => {
  return (
    <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden bg-bgPrimary">
      {/* Ambient Animated Blobs */}
      <div 
        className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full bg-accent/10 blur-[120px] animate-drift1"
        style={{ willChange: 'transform' }}
      />
      <div 
        className="absolute top-[35%] -right-20 w-[450px] h-[450px] rounded-full bg-accentCyan/10 blur-[100px] animate-drift2"
        style={{ willChange: 'transform' }}
      />
      <div 
        className="absolute -bottom-60 left-[20%] w-[600px] h-[600px] rounded-full bg-accentPink/8 blur-[140px] animate-drift1"
        style={{ willChange: 'transform', animationDelay: '-5s', animationDuration: '25s' }}
      />

      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 opacity-[0.4] bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />

      {/* Vignette effect */}
      <div className="absolute inset-0 bg-radial-vignette [background-image:radial-gradient(circle_at_center,transparent_0%,rgba(10,10,15,0.8)_80%,#0a0a0f_100%)]" />
    </div>
  )
}

export default Background
