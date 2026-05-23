import React from 'react';
import { motion, useSpring, useMotionValue } from 'motion/react';

export default function NeuralCursor() {
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  
  const springConfig = { damping: 25, stiffness: 250 };
  const cursorXSpring = useSpring(cursorX, springConfig);
  const cursorYSpring = useSpring(cursorY, springConfig);

  // Spotlight springs
  const spotlightX = useSpring(cursorX, springConfig);
  const spotlightY = useSpring(cursorY, springConfig);

  React.useEffect(() => {
    const moveCursor = (e: MouseEvent) => {
      cursorX.set(e.clientX - 16);
      cursorY.set(e.clientY - 16);
    };

    window.addEventListener('mousemove', moveCursor);
    return () => window.removeEventListener('mousemove', moveCursor);
  }, [cursorX, cursorY]);

  return (
    <>
      <motion.div
        className="fixed top-0 left-0 w-8 h-8 rounded-full border border-emerald-500/50 pointer-events-none z-[999] hidden lg:block"
        style={{
          x: cursorXSpring,
          y: cursorYSpring,
        }}
      >
        <div className="absolute inset-0 rounded-full bg-emerald-500/10 blur-md" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-emerald-500 rounded-full shadow-[0_0_10px_#10b981]" />
      </motion.div>
      <motion.div
        className="fixed top-0 left-0 w-64 h-64 bg-emerald-500 rounded-full pointer-events-none z-[998] opacity-[0.03] blur-[100px] hidden lg:block"
        style={{
          x: spotlightX,
          y: spotlightY,
          transform: 'translate(-50%, -50%)'
        }}
      />
    </>
  );
}
