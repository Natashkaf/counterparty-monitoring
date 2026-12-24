export function LoadingState({ text = 'Загрузка...' }: { text?: string }) {
  return <p className="state">{text}</p>
}

export function EmptyState({ text }: { text: string }) {
  return <p className="state">{text}</p>
}

export function ErrorState({ text }: { text: string }) {
  return <p className="state state-error">{text}</p>
}
