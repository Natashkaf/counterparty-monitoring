import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { getNotifications, markAllNotificationsRead, markNotificationRead } from '../api/client'
import { formatDateTime } from '../api/format'
import { severityLabel } from '../api/labels'
import { TableWrap } from '../components/TableWrap'
import { EmptyState, ErrorState, LoadingState } from '../components/UiState'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { ExpandableTabs } from '../components/ui/ExpandableTabs'
import { AlertTriangle, Bell, History } from 'lucide-react'
import { useToast } from '../notifications/toast-context'

export function NotificationsPage() {
  const queryClient = useQueryClient()
  const toast = useToast()
  const navigate = useNavigate()
  const [tab, setTab] = useState<'unread' | 'critical' | 'history'>('unread')
  const noticesQuery = useQuery({ queryKey: ['notifications'], queryFn: getNotifications })

  const readMutation = useMutation({
    mutationFn: markNotificationRead,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['notifications'] })
      await queryClient.invalidateQueries({ queryKey: ['unread-count'] })
    },
  })
  const readAllMutation = useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: async () => {
      toast.push('Все уведомления прочитаны', 'success')
      await queryClient.invalidateQueries({ queryKey: ['notifications'] })
      await queryClient.invalidateQueries({ queryKey: ['unread-count'] })
    },
  })

  const items = useMemo(() => {
    const list = noticesQuery.data ?? []
    if (tab === 'unread') return list.filter((item) => !item.read)
    if (tab === 'critical') return list.filter((item) => item.severity === 'critical')
    return list
  }, [noticesQuery.data, tab])

  return (
    <section className="page">
      <div className="page-head">
        <div>
          <h1>Центр уведомлений</h1>
          <p>Непрочитанные события, критичные сигналы и история. Email-канал подготовлен, но пока выключен.</p>
        </div>
        <Button
          type="button"
          variant="secondary"
          onClick={() => readAllMutation.mutate()}
          disabled={readAllMutation.isPending}
        >
          Прочитать все
        </Button>
      </div>

      <ExpandableTabs
        ariaLabel="Разделы уведомлений"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'unread', label: 'Непрочитанные', icon: Bell },
          { id: 'critical', label: 'Критичные', icon: AlertTriangle },
          { id: 'history', label: 'История', icon: History },
        ]}
      />

      <div className="row-between channel-row">
        <p className="hint">В приложении — включено. Email — будет подключён позже.</p>
        <Button type="button" variant="secondary" disabled>
          Email недоступен
        </Button>
      </div>

      {noticesQuery.isLoading ? <LoadingState /> : null}
      {noticesQuery.isError ? <ErrorState text="Не удалось загрузить уведомления" /> : null}
      {items.length === 0 && !noticesQuery.isLoading ? (
        <EmptyState text="В этом разделе уведомлений нет" />
      ) : null}

      {items.length > 0 ? (
        <TableWrap>
          <table className="notice-table">
            <colgroup>
              <col className="col-event" />
              <col className="col-sev" />
              <col className="col-date" />
              <col className="col-channel" />
              <col className="col-status" />
              <col className="col-action" />
            </colgroup>
            <thead>
              <tr>
                <th>Событие</th>
                <th>Критичность</th>
                <th>Когда</th>
                <th>Канал</th>
                <th>Статус</th>
                <th>Действие</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className={item.read ? '' : 'unread'}>
                  <td>
                    <strong>{item.title}</strong>
                    <div className="cell-muted cell-clip" title={item.body}>
                      {item.body}
                    </div>
                  </td>
                  <td>
                    <Badge tone={item.severity}>{severityLabel[item.severity]}</Badge>
                  </td>
                  <td className="nowrap">{formatDateTime(item.createdAt)}</td>
                  <td>{item.channel === 'email' ? 'email' : 'приложение'}</td>
                  <td>{item.read ? 'прочитано' : 'непрочитано'}</td>
                  <td>
                    <div className="table-actions">
                      {item.changeId ? (
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={() => navigate(`/changes?event=${item.changeId}`)}
                        >
                          К событию
                        </Button>
                      ) : item.counterpartyId ? (
                        <Link className="btn btn-secondary" to={`/counterparties/${item.counterpartyId}`}>
                          К контрагенту
                        </Link>
                      ) : null}
                      {!item.read ? (
                        <Button type="button" onClick={() => readMutation.mutate(item.id)}>
                          Прочитано
                        </Button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      ) : null}
    </section>
  )
}
