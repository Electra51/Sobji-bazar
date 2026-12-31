'use client'

import { useTranslations } from 'next-intl'
import { type FormEvent, useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import EmptyState from '@/components/dashboard/EmptyState'
import PageHeader from '@/components/dashboard/PageHeader'
import StatusBadge from '@/components/orders/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ApiError, api } from '@/lib/api'
import type { AdminUser, Paginated } from '@/types/api'

export default function AdminUsersPage() {
  const t = useTranslations('adminOps')
  const [role, setRole] = useState('')
  const [status, setStatus] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState<Paginated<AdminUser> | null>(null)
  const [loading, setLoading] = useState(true)
  const [pendingId, setPendingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)

    const query = new URLSearchParams({
      page: String(page),
      limit: '10',
    })

    if (role) query.set('role', role)
    if (status) query.set('status', status)
    if (search) query.set('search', search)

    try {
      setData(
        await api.get<Paginated<AdminUser>>(
          `/api/v1/admin/users?${query.toString()}`,
        ),
      )
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : t('users.loadError'),
      )
    } finally {
      setLoading(false)
    }
  }, [page, role, status, search])

  useEffect(() => {
    void load()
  }, [load])

  const applySearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSearch(searchInput.trim())
    setPage(1)
  }

  const toggleStatus = async (user: AdminUser) => {
    const nextStatus =
      user.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE'

    if (
      nextStatus === 'SUSPENDED' &&
      !window.confirm(t('users.suspendConfirm', { name: user.name }))
    ) {
      return
    }

    setPendingId(user.id)

    try {
      await api.patch(`/api/v1/admin/users/${user.id}/status`, {
        status: nextStatus,
      })
      toast.success(
        nextStatus === 'SUSPENDED'
          ? t('users.suspendedToast')
          : t('users.activatedToast'),
      )
      await load()
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : t('users.updateError'),
      )
    } finally {
      setPendingId(null)
    }
  }

  return (
    <div>
      <PageHeader
        title={t('users.title')}
        description={t('users.description')}
      />

      <div className="mb-4 flex flex-wrap items-end gap-2">
        <select
          value={role}
          onChange={(event) => {
            setRole(event.target.value)
            setPage(1)
          }}
          className="h-9 rounded-md border border-input bg-transparent px-2 text-sm"
          aria-label={t('users.filterByRole')}
        >
          <option value="">{t('users.roles.all')}</option>
          <option value="CUSTOMER">{t('users.roles.customer')}</option>
          <option value="SELLER">{t('users.roles.seller')}</option>
          <option value="ADMIN">{t('users.roles.admin')}</option>
        </select>

        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value)
            setPage(1)
          }}
          className="h-9 rounded-md border border-input bg-transparent px-2 text-sm"
          aria-label={t('users.filterByStatus')}
        >
          <option value="">{t('users.statuses.all')}</option>
          <option value="ACTIVE">{t('users.statuses.active')}</option>
          <option value="SUSPENDED">{t('users.statuses.suspended')}</option>
        </select>

        <form className="flex flex-1 gap-2 sm:max-w-xs" onSubmit={applySearch}>
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder={t('users.searchPlaceholder')}
            aria-label={t('users.searchAria')}
          />
          <Button type="submit" variant="outline">
            {t('common.search')}
          </Button>
        </form>
      </div>

      {loading ? (
        <div className="h-72 animate-pulse rounded-xl bg-muted" />
      ) : !data?.items.length ? (
        <EmptyState title={t('users.emptyTitle')} />
      ) : (
        <>
          <Card className="overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead className="border-b bg-muted/50 text-left">
                  <tr>
                    <th className="px-4 py-3 font-medium">
                      {t('users.columns.user')}
                    </th>
                    <th className="px-4 py-3 font-medium">
                      {t('users.columns.role')}
                    </th>
                    <th className="px-4 py-3 font-medium">
                      {t('users.columns.verified')}
                    </th>
                    <th className="px-4 py-3 font-medium">
                      {t('users.columns.joined')}
                    </th>
                    <th className="px-4 py-3 font-medium">
                      {t('users.columns.status')}
                    </th>
                    <th className="px-4 py-3 text-right font-medium">
                      {t('users.columns.actions')}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((user) => (
                    <tr key={user.id} className="border-b last:border-0">
                      <td className="px-4 py-3">
                        <p className="font-medium">{user.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </td>
                      <td className="px-4 py-3 capitalize">
                        {t.has(`users.roleLabels.${user.role}`)
                          ? t(`users.roleLabels.${user.role}`)
                          : user.role.toLowerCase()}
                      </td>
                      <td className="px-4 py-3">
                        {user.emailVerified
                          ? t('common.yes')
                          : t('common.no')}
                      </td>
                      <td className="px-4 py-3">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={user.status} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={pendingId === user.id}
                          onClick={() => void toggleStatus(user)}
                        >
                          {user.status === 'ACTIVE'
                            ? t('users.suspend')
                            : t('users.activate')}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="mt-4 flex items-center justify-between text-sm">
            <p className="text-muted-foreground">
              {t('common.pageOf', {
                page: data.meta.page,
                total: Math.max(1, data.meta.totalPages),
              })}
            </p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
              >
                {t('common.previous')}
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={page >= data.meta.totalPages}
                onClick={() => setPage((current) => current + 1)}
              >
                {t('common.next')}
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
