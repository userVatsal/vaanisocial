export type Strength = 0 | 1 | 2 | 3;

export function scorePassword(pw: string): Strength {
  if (!pw) return 0;
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  // Map raw 0–5 to 0/1/2/3 buckets
  if (score <= 1) return 1;
  if (score <= 3) return 2;
  return 3;
}

const LABELS = ["", "Weak", "Medium", "Strong"] as const;
const COLORS = ["bg-g2", "bg-red-500", "bg-amber-500", "bg-green-600"];

export function PasswordStrength({ password }: { password: string }) {
  const s = scorePassword(password);
  return (
    <div className="mt-2">
      <div className="flex gap-1">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors ${
              s >= i ? COLORS[s] : "bg-g2"
            }`}
          />
        ))}
      </div>
      {password && (
        <p className="mt-1 text-[11px] font-medium text-t3">
          Strength: <span className="text-t2">{LABELS[s]}</span>
        </p>
      )}
    </div>
  );
}
