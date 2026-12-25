interface ProgressProps {
  value: number
}

export function Progress({ value }: ProgressProps) {
  const clamped = Math.max(0, Math.min(100, value))
  return (
    <div
      className="upload-progress"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
    >
      <span style={{ width: `${clamped}%` }} />
    </div>
  )
}
