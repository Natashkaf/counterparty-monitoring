import { formatDate } from '../../api/format'

export function DateField({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <label className="date-field">
      {label}
      <span className="date-display">{value ? formatDate(value) : 'дд.мм.гггг'}</span>
      <input
        type="date"
        lang="ru"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  )
}
