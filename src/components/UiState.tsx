export function LoadingState({ text = 'Загрузка...' }: { text?: string }) {
  return <p className="state card">{text}</p>
}

export function EmptyState({ text }: { text: string }) {
  return <p className="state card">{text}</p>
}

export function ErrorState({ text }: { text: string }) {
  return <p className="state state-error card">{text}</p>
}
