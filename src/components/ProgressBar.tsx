export default function ProgressBar({ value }: { value: number }) {
  const safe = Math.max(0, Math.min(100, value));
  return (
    <div className="h-2 w-full rounded bg-zinc-800">
      <div className="h-2 rounded bg-indigo-500" style={{ width: `${safe}%` }} />
    </div>
  );
}
