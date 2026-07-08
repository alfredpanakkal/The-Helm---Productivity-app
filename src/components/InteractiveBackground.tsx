/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppTheme } from '../types';

interface InteractiveBackgroundProps {
  theme: AppTheme;
}

const THEME_ACCENT_COLORS: Record<string, string> = {
  dark: '#6366f1',
  amoled: '#a855f7',
  ocean: '#0ea5e9',
  forest: '#10b981',
  glass: '#ec4899',
  light: '#0056D2', // High-visibility royal blue for contrast on light backgrounds
};

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  baseAlpha: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  speed: number;
}

export default function InteractiveBackground({ theme }: InteractiveBackgroundProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const mouseRef = React.useRef<{ x: number; y: number }>({ x: -1000, y: -1000 });
  const targetColor = THEME_ACCENT_COLORS[theme] || '#6366f1';
  const isLight = theme === 'light';

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let particles: Particle[] = [];
    let ripples: Ripple[] = [];
    const maxParticles = 45;

    // Resize canvas
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
    };

    // Initialize particles
    const initParticles = () => {
      particles = [];
      const w = canvas.width;
      const h = canvas.height;
      for (let i = 0; i < maxParticles; i++) {
        const baseAlpha = 0.15 + Math.random() * 0.35;
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          radius: 1 + Math.random() * 2,
          alpha: baseAlpha,
          baseAlpha: baseAlpha,
        });
      }
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // Mouse movement listener
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };

    // Global click ripple listener
    const handleGlobalClick = (e: MouseEvent) => {
      // Prevent spawning ripples from header/sidebar clicks to keep it non-intrusive
      const target = e.target as HTMLElement;
      if (target.closest('button') || target.closest('aside') || target.closest('header') || target.closest('input') || target.closest('select')) {
        return;
      }
      
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 0,
        maxRadius: 100 + Math.random() * 80,
        alpha: 0.6,
        speed: 2.5 + Math.random() * 1.5,
      });

      // Spawn occasional extra burst particles
      for (let i = 0; i < 4; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1 + Math.random() * 2;
        particles.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: 1 + Math.random() * 1.5,
          alpha: 0.8,
          baseAlpha: 0, // transient particle
        });
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('click', handleGlobalClick);

    // Main animation loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const w = canvas.width;
      const h = canvas.height;
      const mouse = mouseRef.current;

      // Draw active ripples
      ripples = ripples.filter(ripple => {
        ctx.beginPath();
        ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
        ctx.strokeStyle = targetColor;
        ctx.globalAlpha = ripple.alpha;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ripple.radius += ripple.speed;
        ripple.alpha -= 0.015;
        return ripple.alpha > 0;
      });

      // Draw connecting lines (constellations)
      ctx.lineWidth = 0.6;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 130) {
            const alpha = (1 - dist / 130) * (isLight ? 0.16 : 0.08);
            ctx.strokeStyle = targetColor;
            ctx.globalAlpha = alpha;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw and update particles
      particles = particles.filter(p => {
        // Subtle drift movement
        p.x += p.vx;
        p.y += p.vy;

        // Bounce/Wrap boundaries
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        // Interactive gravitational cursor reaction
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < 180) {
          const force = (180 - dist) / 180;
          // Slowly nudge away/attract
          p.x -= (dx / dist) * force * 0.9;
          p.y -= (dy / dist) * force * 0.9;
          // Increase glowing intensity near cursor
          p.alpha = Math.min(1, p.baseAlpha + force * (isLight ? 0.6 : 0.4));
        } else {
          // Return to base alpha
          if (p.baseAlpha > 0) {
            p.alpha = p.alpha * 0.95 + p.baseAlpha * 0.05;
          } else {
            // Decaying transient burst particle
            p.alpha -= 0.01;
          }
        }

        // Render particle
        if (p.alpha > 0) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = targetColor;
          ctx.globalAlpha = p.alpha;
          ctx.fill();
          
          // Additional small ambient glow ring for larger particles
          if (p.radius > 1.8 && p.alpha > 0.3) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius * 2.5, 0, Math.PI * 2);
            ctx.fillStyle = targetColor;
            ctx.globalAlpha = p.alpha * 0.15;
            ctx.fill();
          }
          return true;
        }
        return false;
      });

      // Keep minimum particles alive if transient ones died
      if (particles.filter(p => p.baseAlpha > 0).length < maxParticles) {
        const baseAlpha = 0.15 + Math.random() * 0.35;
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          radius: 1 + Math.random() * 2,
          alpha: baseAlpha,
          baseAlpha: baseAlpha,
        });
      }

      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('click', handleGlobalClick);
    };
  }, [theme, targetColor]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ mixBlendMode: isLight ? 'multiply' : 'screen', opacity: isLight ? 0.85 : 1 }}
    />
  );
}
