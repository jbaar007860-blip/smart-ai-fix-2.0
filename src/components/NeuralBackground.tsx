import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

export default function NeuralBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme, animPreset, animSpeed, particlesCount, interactiveConnections } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];
    const isMobile = window.innerWidth < 768;
    // Adapt particle count to both user preference and mobile device constraints
    const actualCount = isMobile ? Math.min(particlesCount, 25) : particlesCount;
    const connectionDistance = isMobile ? 70 : 110; 
    const mouse = { x: 0, y: 0 };

    // Set Up custom colors based on animation preset chosen by the user
    const getPresetColors = () => {
      switch (animPreset) {
        case 'gold':
          return {
            primary: 'rgba(212, 175, 55, 0.5)',
            secondary: 'rgba(245, 158, 11, 0.5)',
            line: 'rgba(212, 175, 55, '
          };
        case 'neon':
          return {
            primary: 'rgba(99, 102, 241, 0.6)', // Indigo
            secondary: 'rgba(168, 85, 247, 0.6)', // Purple
            line: 'rgba(139, 92, 246, '
          };
        case 'cyberpunk':
          return {
            primary: 'rgba(244, 63, 94, 0.6)', // Rose Green Cyber Red
            secondary: 'rgba(6, 182, 212, 0.6)', // Neon Cyan
            line: 'rgba(6, 182, 212, '
          };
        case 'emerald':
        default:
          return {
            primary: 'rgba(16, 185, 129, 0.5)', // Bio Emerald
            secondary: 'rgba(52, 211, 153, 0.5)',
            line: 'rgba(16, 185, 129, '
          };
      }
    };

    const colors = getPresetColors();

    class Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      color: string;

      constructor(width: number, height: number, useAltColor: boolean) {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        // Base velocity scaled by users selected speed
        const speedScale = animSpeed || 1.0;
        this.vx = (Math.random() - 0.5) * 0.4 * speedScale;
        this.vy = (Math.random() - 0.5) * 0.4 * speedScale;
        this.size = Math.random() * 2.5 + 0.5;
        this.color = useAltColor ? colors.secondary : colors.primary;
      }

      update(width: number, height: number) {
        // Subtle move towards mouse
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const distSq = dx * dx + dy * dy;
        const attractionCoefficient = 0.00002 * (animSpeed || 1.0);
        
        if (distSq < 160000) { // 400^2
          this.vx += dx * attractionCoefficient;
          this.vy += dy * attractionCoefficient;
        }

        this.x += this.vx;
        this.y += this.vy;

        // Bounce with friction
        if (this.x < 0 || this.x > width) this.vx *= -0.8;
        if (this.y < 0 || this.y > height) this.vy *= -0.8;
      }

      draw(ctx: CanvasRenderingContext2D) {
        ctx.beginPath();
        // Cyberpunk mode particles has slight extra glow
        if (animPreset === 'cyberpunk') {
          ctx.shadowBlur = 4;
          ctx.shadowColor = this.color;
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
      }
    }

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      particles = Array.from({ length: actualCount }, (_, i) => 
        new Particle(canvas.width, canvas.height, i % 2 === 0)
      );
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const connDistSq = connectionDistance * connectionDistance;
      
      particles.forEach(p => {
        p.update(canvas.width, canvas.height);
        p.draw(ctx);
      });

      ctx.shadowBlur = 0; 
      ctx.lineWidth = animPreset === 'cyberpunk' ? 0.7 : 0.45; // slightly thicker links in cyberpunk profile

      if (interactiveConnections) {
        for (let i = 0; i < particles.length; i++) {
          const p1 = particles[i];
          for (let j = i + 1; j < particles.length; j++) {
            const p2 = particles[j];
            const dx = p1.x - p2.x;
            const dy = p1.y - p2.y;
            const distSq = dx * dx + dy * dy;

            if (distSq < connDistSq) {
              const opacity = 0.16 * (1 - Math.sqrt(distSq) / connectionDistance);
              
              ctx.strokeStyle = `${colors.line}${opacity})`;
              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.stroke();
            }
          }
        }
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handleMouseMove);
    resize();
    animate();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, [animPreset, animSpeed, particlesCount, interactiveConnections]);

  return (
    <canvas
      ref={canvasRef}
      className={`fixed inset-0 -z-50 pointer-events-none transition-all duration-1000 ${
        theme === 'light' ? 'opacity-25' : 'opacity-65'
      }`}
      style={{ filter: animPreset === 'cyberpunk' ? 'blur(0.5px)' : 'blur(1px)' }}
    />
  );
}
