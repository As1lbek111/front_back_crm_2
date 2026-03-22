import React, { useEffect, useState } from 'react'
import { lessonsApi, groupsApi } from '../api/services'
import { Button, Table, PageHeader, Modal, FormGroup, Input, Select, Confirm } from '../components/ui'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

const empty = { title: '', groupId: '' }

export default function LessonsPage() {
  const [groups, setGroups] = useState([])
  const [selectedGroup, setSelectedGroup] = useState('')
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)
  const [confirm, setConfirm] = useState(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    groupsApi.getAll().then(r => setGroups(r.data ?? [])).catch(() => {})
  }, [])

  const loadLessons = async (gId) => {
    if (!gId) return
    setLoading(true)
    try {
      const res = await groupsApi.getLessons(gId)
      setData(res.data ?? [])
    } catch {
      toast.error("Darslar yuklanmadi")
      setData([])
    } finally {
      setLoading(false)
    }
  }

  const handleGroupChange = (e) => {
    const v = e.target.value
    setSelectedGroup(v)
    loadLessons(v)
  }

  const openCreate = () => {
    setEditing(null)
    setForm({ title: '', groupId: selectedGroup })
    setModal(true)
  }

  const openEdit = (row) => {
    setEditing(row)
    setForm({ title: row.title ?? '', groupId: row.groupId ?? '' })
    setModal(true)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const payload = { ...form, groupId: Number(form.groupId) }
      if (editing) {
        await lessonsApi.update(editing.id, payload)
        toast.success("Yangilandi")
      } else {
        await lessonsApi.create(payload)
        toast.success("Yaratildi")
      }
      setModal(false)
      loadLessons(selectedGroup)
    } catch (err) {
      toast.error(err.response?.data?.message ?? "Xatolik yuz berdi")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await lessonsApi.delete(confirm.id)
      toast.success("O'chirildi")
      setConfirm(null)
      loadLessons(selectedGroup)
    } catch {
      toast.error("O'chirib bo'lmadi")
    } finally {
      setDeleting(false)
    }
  }

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const columns = [
    { label: '#', key: 'id', width: 50 },
    { label: 'Dars mavzusi', render: r => <span style={{ fontWeight: 600 }}>{r.title}</span> },
    { label: 'Guruh', render: r => r.group?.name ?? '—' },
    { label: "Yaratilgan", render: r => r.created_at?.slice(0, 10) },
    { label: '', width: 90, render: r => (
      <div style={{ display: 'flex', gap: 4 }}>
        <Button size="sm" variant="secondary" icon={<Pencil size={12} />} onClick={() => openEdit(r)}>Tahrir</Button>
        <Button size="sm" variant="danger" icon={<Trash2 size={12} />} onClick={() => setConfirm(r)}></Button>
      </div>
    )},
  ]

  return (
    <div>
      <PageHeader
        title="Darslar"
        subtitle="Guruh bo'yicha darslarni boshqarish"
        action={<Button icon={<Plus size={14} />} onClick={openCreate} disabled={!selectedGroup}>Yangi dars</Button>}
      />

      <div style={{ marginBottom: 14, maxWidth: 320 }}>
        <Select value={selectedGroup} onChange={handleGroupChange}>
          <option value="">Guruhni tanlang...</option>
          {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
        </Select>
      </div>

      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)' }}>
        <Table columns={columns} data={data} loading={loading} emptyText={selectedGroup ? "Darslar yo'q" : "Guruh tanlang"} />
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Darsni tahrirlash' : 'Yangi dars'} width={440}>
        <FormGroup label="Guruh">
          <Select value={form.groupId} onChange={set('groupId')}>
            <option value="">Tanlang</option>
            {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
          </Select>
        </FormGroup>
        <FormGroup label="Dars mavzusi"><Input value={form.title} onChange={set('title')} placeholder="React Hooks" /></FormGroup>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 4 }}>
          <Button variant="secondary" onClick={() => setModal(false)}>Bekor qilish</Button>
          <Button loading={saving} onClick={handleSave}>{editing ? 'Saqlash' : 'Yaratish'}</Button>
        </div>
      </Modal>

      <Confirm
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Darsni o'chirish"
        description={`"${confirm?.title}" darsini o'chirishni tasdiqlaysizmi?`}
      />
    </div>
  )
}
