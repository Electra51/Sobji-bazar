'use client'

import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import EmptyState from '@/components/dashboard/EmptyState'
import PageHeader from '@/components/dashboard/PageHeader'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ApiError, api } from '@/lib/api'
import type { Category } from '@/types/api'

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [sortOrder, setSortOrder] = useState('0')
  const [submitting, setSubmitting] = useState(false)
  const [pendingId, setPendingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)

    try {
      setCategories(
        await api.get<Category[]>('/api/v1/category/admin/all'),
      )
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : 'Could not load categories.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const createCategory = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitting(true)

    try {
      await api.post('/api/v1/category', {
        name: name.trim(),
        description: description.trim() || undefined,
        sortOrder: Number(sortOrder) || 0,
      })
      toast.success('Category created')
      setName('')
      setDescription('')
      setSortOrder('0')
      await load()
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : 'Could not create the category.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const toggleActive = async (category: Category) => {
    setPendingId(category.id)

    try {
      await api.patch(`/api/v1/category/${category.id}`, {
        isActive: !category.isActive,
      })
      await load()
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : 'Could not update the category.',
      )
    } finally {
      setPendingId(null)
    }
  }

  const removeCategory = async (category: Category) => {
    if (!window.confirm(`Delete "${category.name}"?`)) return

    setPendingId(category.id)

    try {
      await api.delete(`/api/v1/category/${category.id}`)
      toast.success('Category deleted')
      await load()
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : 'Could not delete the category.',
      )
    } finally {
      setPendingId(null)
    }
  }

  const nameById = new Map(
    categories.map((category) => [category.id, category.name]),
  )

  return (
    <div>
      <PageHeader
        title="Categories"
        description="Create the catalog taxonomy sellers pick from."
      />

      <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
        <Card className="p-5">
          <h2 className="font-semibold">Add category</h2>
          <form className="mt-4 space-y-3" onSubmit={createCategory}>
            <div className="space-y-2">
              <Label htmlFor="category-name">Name</Label>
              <Input
                id="category-name"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Vegetables"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category-description">Description</Label>
              <Textarea
                id="category-description"
                rows={2}
                value={description}
                onChange={(event) =>
                  setDescription(event.target.value)
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category-sort">Sort order</Label>
              <Input
                id="category-sort"
                type="number"
                min="0"
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
              />
            </div>

            <Button type="submit" disabled={submitting}>
              {submitting ? 'Creating…' : 'Create category'}
            </Button>
          </form>
        </Card>

        <div>
          {loading ? (
            <div className="h-72 animate-pulse rounded-xl bg-muted" />
          ) : categories.length === 0 ? (
            <EmptyState title="No categories yet" />
          ) : (
            <Card className="overflow-hidden p-0">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-sm">
                  <thead className="border-b bg-muted/50 text-left">
                    <tr>
                      <th className="px-4 py-3 font-medium">Category</th>
                      <th className="px-4 py-3 font-medium">Parent</th>
                      <th className="px-4 py-3 font-medium">Order</th>
                      <th className="px-4 py-3 font-medium">Active</th>
                      <th className="px-4 py-3 text-right font-medium">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((category) => (
                      <tr
                        key={category.id}
                        className="border-b last:border-0"
                      >
                        <td className="px-4 py-3">
                          <p className="font-medium">{category.name}</p>
                          <p className="text-xs text-muted-foreground">
                            /{category.slug}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          {category.parentId
                            ? nameById.get(category.parentId) ?? '—'
                            : '—'}
                        </td>
                        <td className="px-4 py-3">
                          {category.sortOrder}
                        </td>
                        <td className="px-4 py-3">
                          {category.isActive ? 'Yes' : 'No'}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-1">
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={pendingId === category.id}
                              onClick={() => void toggleActive(category)}
                            >
                              {category.isActive ? 'Hide' : 'Show'}
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-destructive hover:text-destructive"
                              disabled={pendingId === category.id}
                              onClick={() => void removeCategory(category)}
                            >
                              Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
