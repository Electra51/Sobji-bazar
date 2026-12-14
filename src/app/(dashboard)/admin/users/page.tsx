'use client'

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
          : 'Could not load users.',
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
      !window.confirm(`Suspend ${user.name}?`)
    ) {
      return
    }

    setPendingId(user.id)

    try {
      await api.patch(`/api/v1/admin/users/${user.id}/status`, {
        status: nextStatus,
      })
      toast.success(
        nextStatus === 'SUSPENDED' ? 'User suspended' : 'User activated',
      )
      await load()
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : 'Could not update the user.',
      )
    } finally {
      setPendingId(null)
    }
  }

  return (
    <div>
      <PageHeader
        title="Users"
        description="Manage customer, seller and admin accounts."
      />

      <div className="mb-4 flex flex-wrap items-end gap-2">
        <select
          value={role}
          onChange={(event) => {
            setRole(event.target.value)
            setPage(1)
          }}
          className="h-9 rounded-md border border-input bg-transparent px-2 text-sm"
          aria-label="Filter by role"
        >
          <option value="">All roles</option>
          <option value="CUSTOMER">Customers</option>
          <option value="SELLER">Sellers</option>
          <option value="ADMIN">Admins</option>
        </select>

        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value)
            setPage(1)
          }}
          className="h-9 rounded-md border border-input bg-transparent px-2 text-sm"
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="SUSPENDED">Suspended</option>
        </select>

        <form className="flex flex-1 gap-2 sm:max-w-xs" onSubmit={applySearch}>
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search name or email"
            aria-label="Search users"
          />
          <Button type="submit" variant="outline">
            Search
          </Button>
        </form>
      </div>

      {loading ? (
        <div className="h-72 animate-pulse rounded-xl bg-muted" />
      ) : !data?.items.length ? (
        <EmptyState title="No users found" />
      ) : (
        <>
          <Card className="overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead className="border-b bg-muted/50 text-left">
                  <tr>
                    <th className="px-4 py-3 font-medium">User</th>
                    <th className="px-4 py-3 font-medium">Role</th>
                    <th className="px-4 py-3 font-medium">Verified</th>
                    <th className="px-4 py-3 font-medium">Joined</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 text-right font-medium">
                      Actions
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
                        {user.role.toLowerCase()}
                      </td>
                      <td className="px-4 py-3">
                        {user.emailVerified ? 'Yes' : 'No'}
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
                            ? 'Suspend'
                            : 'Activate'}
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
              Page {data.meta.page} of {Math.max(1, data.meta.totalPages)}
            </p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
              >
                Previous
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={page >= data.meta.totalPages}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
