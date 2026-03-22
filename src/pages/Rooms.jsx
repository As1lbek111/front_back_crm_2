import React, { useEffect, useState } from 'react'
import { roomsApi } from '../api/services'
import { Button, Table, PageHeader, Modal, FormGroup, Input, Badge, Confirm } from '../components/ui'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

const STATUS_COLORS = { ACTIVE: 'green', INACTIVE: 'red', FREEZE: 'yellow' }
const STATUS_LABELS = { ACTIVE: 'Faol', INACTIVE: 'Nofaol', FREEZE: 'Muzlatilgan' }
const empty = { name: '', capacity: '' }

export default function RoomsPage() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)
  const [confirm, setConfirm] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const res = await roomsApi.getAll()
      setData(res.data ?? [])
    } catch {
      toast.error("Ma'lumot yuklanmadi")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const openCreate = () => { setEditing(null); setForm(empty); setModal(true) }
  const openEdit = (row) => {
    setEditing(row)
    setForm({ name: row.name ?? '', capacity: row.capacity ?? '' })
    setModal(true)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const payload = { ...form, capacity: Number(form.capacity) }
      if (editing) {
        await roomsApi.update(editing.id, payload)
        toast.success("Yangilandi")
      } else {
        await roomsApi.create(payload)
        toast.success("Yaratildi")
      }
      setModal(false)
      load()
    } catch (err) {
      toast.error(err.response?.data?.message ?? "Xatolik yuz berdi")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await roomsApi.delete(confirm.id)
      toast.success("O'chirildi")
      setConfirm(null)
      load()
    } catch {
      toast.error("O'chirib bo'lmadi")
    } finally {
      setDeleting(false)
    }
  }

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const columns = [
    { label: '#', key: 'id', width: 50 },
    { label: 'Xona nomi', render: r => <span style={{ fontWeight: 600 }}>{r.name}</span> },
    { label: 'Sig\'im', render: r => `${r.capacity} o'rin` },
    { label: 'Status', render: r => <Badge color={STATUS_COLORS[r.status]}>{STATUS_LABELS[r.status] ?? r.status}</Badge> },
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
        title="Xonalar"
        subtitle="O'quv xonalarini boshqarish"
        action={<Button icon={<Plus size={14} />} onClick={openCreate}>Yangi xona</Button>}
      />

      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)' }}>
        <Table columns={columns} data={data} loading={loading} />
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Xonani tahrirlash' : 'Yangi xona'} width={420}>
        <FormGroup label="Xona nomi"><Input value={form.name} onChange={set('name')} placeholder="Xona 101" /></FormGroup>
        <FormGroup label="Sig'im (o'rin soni)"><Input type="number" min="1" value={form.capacity} onChange={set('capacity')} placeholder="20" /></FormGroup>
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
        title="Xonani o'chirish"
        description={`"${confirm?.name}" xonasini o'chirishni tasdiqlaysizmi?`}
      />
    </div>
  )
}
