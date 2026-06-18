import { useState, type CSSProperties } from "react";

// Neon retro palette for the win salute.
const COLORS = ["#00f0ff", "#ff3864", "#39ff14", "#ffe600", "#ff2e97", "#9d7bd8"];

export default function Confetti({ count = 90 }: { count?: number }) {
    // Generate the pieces once, when the salute first appears.
    const [pieces] = useState(() =>
        Array.from({ length: count }, (_, i) => ({
            id: i,
            left: Math.random() * 100,
            delay: Math.random() * 0.5,
            duration: 1.6 + Math.random() * 1.6,
            size: 6 + Math.random() * 9,
            color: COLORS[Math.floor(Math.random() * COLORS.length)],
            rot: Math.random() * 360,
            drift: (Math.random() - 0.5) * 160,
        })),
    );

    return (
        <div className="confetti" aria-hidden>
            {pieces.map(p => (
                <span
                    key={p.id}
                    className="confetti-piece"
                    style={{
                        left: `${p.left}%`,
                        width: p.size,
                        height: p.size,
                        background: p.color,
                        boxShadow: `0 0 6px ${p.color}`,
                        animationDelay: `${p.delay}s`,
                        animationDuration: `${p.duration}s`,
                        "--rot": `${p.rot}deg`,
                        "--drift": `${p.drift}px`,
                    } as CSSProperties}
                />
            ))}
        </div>
    );
}
