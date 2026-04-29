'use client';
import Image from 'next/image'

export default function SplashScreen() {
  return (
    <div
      data-testid="splash-screen"
      className="fixed inset-0 flex flex-col items-center justify-center"
      style={{ background: 'var(--color-primary)' }}
    >
      {/* Decorative ring */}
      <div className="relative flex items-center justify-center">
          <Image
            src="/icons/icon-192.png"
            alt="habit logo"
            width={250}
            height={250}
            className="animate-bounce"
          />       
      </div>

  
      <h1
        className="mt-2 text-2xl font-bold text-white tracking-tight"
        style={{ fontFamily: 'var(--font-display)' }}
      > 
        Habit Tracker
      <br />
        Habits every day!
      </h1>

      {/* Loading dots */}
      <div className="mt-12 flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-1.5 h-1.5 rounded-full animate-pulse-soft"
            style={{
              background: 'rgba(255,255,255,0.4)',
              animationDelay: `${i * 200}ms`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
