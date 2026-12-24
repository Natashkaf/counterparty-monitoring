export function DiffPair({
  fieldLabel,
  oldValue,
  newValue,
}: {
  fieldLabel?: string
  oldValue: string
  newValue: string
}) {
  return (
    <div className="diff">
      <div className="diff-col">
        <span>Было{fieldLabel ? ` · ${fieldLabel}` : ''}</span>
        <strong>{oldValue}</strong>
      </div>
      <div className="diff-arrow" aria-hidden="true">
        →
      </div>
      <div className="diff-col">
        <span>Стало</span>
        <strong>{newValue}</strong>
      </div>
    </div>
  )
}
