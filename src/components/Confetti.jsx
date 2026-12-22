const C = ["#6d5ef0", "#1fb5a3", "#f0a93e", "#ee6f8f", "#4aa3ff"];

export default function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 42 }, (_, i) => (
        <i key={i} style={{
          left: `${(i * 37) % 100}%`,
          background: C[i % 5],
          animationDelay: `${(i % 8) * 0.07}s`,
          animationDuration: `${1.5 + (i % 5) * 0.3}s`,
        }} />
      ))}
    </div>
  );
}