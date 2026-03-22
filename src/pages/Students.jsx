import React, { useEffect, useState } from 'react'
import { studentsApi } from '../api/services'
import { Button, Table, PageHeader, Modal, FormGroup, Input, Badge, Confirm } from '../components/ui'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

const STATUS_COLORS = { ACTIVE: 'green', INACTIVE: 'red', FREEZE: 'yellow' }
const STATUS_LABELS = { ACTIVE: 'Faol', INACTIVE: 'Nofaol', FREEZE: 'Muzlatilgan' }
const empty = { fullName: '', email: '', password: '', birth_date: '' }

export default function StudentsPage() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)
  const [confirm, setConfirm] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [photo, setPhoto] = useState(null)
  const [search, setSearch] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const res = await studentsApi.getAll()
      setData(res.data ?? [])
    } catch {
      toast.error("Ma'lumot yuklanmadi")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const openCreate = () => { setEditing(null); setForm(empty); setPhoto(null); setModal(true) }
  const openEdit = (row) => {
    setEditing(row)
    setForm({ fullName: row.fullName ?? '', email: row.email ?? '', password: '', birth_date: row.birth_date?.slice(0, 10) ?? '' })
    setPhoto(null)
    setModal(true)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => { if (v) fd.append(k, v) })
      if (photo) fd.append('photo', photo)
      if (editing) {
        await studentsApi.update(editing.id, fd)
        toast.success("Yangilandi")
      } else {
        await studentsApi.create(fd)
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
      await studentsApi.delete(confirm.id)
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

  const filtered = data.filter(s =>
    s.fullName?.toLowerCase().includes(search.toLowerCase()) ||
    s.email?.toLowerCase().includes(search.toLowerCase())
  )

  const columns = [
    { label: '#', key: 'id', width: 50 },
    { label: "O'quvchi", render: r => (
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--bg)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
          {r.photo
            ? <img src={`/api/uploads/${r.photo}`} alt="" style={{ width: 30, height: 30, borderRadius: '50%', objectFit: 'cover' }} />
            : r.fullName?.[0]}
        </div>
        <div>
          <div style={{ fontWeight: 600, fontSize: 13 }}>{r.fullName}</div>
          <div style={{ fontSize: 12, color: 'var(--text3)' }}>{r.email}</div>
        </div>
      </div>
    )},
    { label: "Tug'ilgan sana", render: r => r.birth_date?.slice(0, 10) },
    { label: 'Status', render: r => <Badge color={STATUS_COLORS[r.status]}>{STATUS_LABELS[r.status] ?? r.status}</Badge> },
    { label: "Qo'shilgan", render: r => r.created_at?.slice(0, 10) },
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
        title="O'quvchilar"
        subtitle="Barcha o'quvchilarni boshqarish"
        action={<Button icon={<Plus size={14} />} onClick={openCreate}>Yangi o'quvchi</Button>}
      />

      <div style={{ marginBottom: 14 }}>
        <Input placeholder="Ism yoki email bo'yicha qidirish..." value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 320 }} />
      </div>

      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)' }}>
        <Table columns={columns} data={filtered} loading={loading} />
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? "O'quvchini tahrirlash" : "Yangi o'quvchi"} width={480}>
        <FormGroup label="Ism familiya"><Input value={form.fullName} onChange={set('fullName')} placeholder="Ali Valiyev" /></FormGroup>
        <FormGroup label="Email"><Input type="email" value={form.email} onChange={set('email')} placeholder="ali@gmail.com" /></FormGroup>
        <FormGroup label={editing ? "Yangi parol (ixtiyoriy)" : "Parol"}><Input type="password" value={form.password} onChange={set('password')} placeholder="••••••••" /></FormGroup>
        <FormGroup label="Tug'ilgan sana"><Input type="date" value={form.birth_date} onChange={set('birth_date')} /></FormGroup>
        <FormGroup label="Rasm"><Input type="file" accept="image/*" onChange={e => setPhoto(e.target.files[0])} /></FormGroup>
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
        title="O'quvchini o'chirish"
        description={`"${confirm?.fullName}" ni o'chirishni tasdiqlaysizmi?`}
      />
    </div>
  )
}
