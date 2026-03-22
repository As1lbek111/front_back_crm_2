import React, { useEffect, useState } from "react";
import { homeworkApi, groupsApi } from "../api/services";
import {
  Button,
  Table,
  PageHeader,
  Modal,
  FormGroup,
  Input,
  Select,
  Confirm,
} from "../components/ui";
import { Plus, Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

const empty = { title: "", groupId: "", lessonId: "" };

export default function HomeworkPage() {
  const [groups, setGroups] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState("");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [file, setFile] = useState(null);

  useEffect(() => {
    groupsApi
      .getAll()
      .then((r) => setGroups(r.data ?? []))
      .catch(() => {});
  }, []);

  const loadLessons = async (gId) => {
    if (!gId) {
      setLessons([]);
      return;
    }
    try {
      const res = await groupsApi.getLessons(gId);
      setLessons(res.data ?? []);
    } catch {
      setLessons([]);
    }
  };

  const loadHomework = async (gId) => {
    if (!gId) return;
    setLoading(true);
    try {
      const res = await homeworkApi.getByGroup(gId);
      setData(res.data ?? []);
    } catch {
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleGroupChange = (e) => {
    const v = e.target.value;
    setSelectedGroup(v);
    loadLessons(v);
    loadHomework(v);
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ ...empty, groupId: selectedGroup });
    setFile(null);
    setModal(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      title: row.title ?? "",
      groupId: row.groupId ?? "",
      lessonId: row.lessonId ?? "",
    });
    setFile(null);
    setModal(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editing) {
        await homeworkApi.update(editing.id, {
          title: form.title,
          groupId: Number(form.groupId),
          lessonId: Number(form.lessonId),
        });
        toast.success("Yangilandi");
      } else {
        const fd = new FormData();
        fd.append("title", form.title);
        fd.append("groupId", form.groupId);
        fd.append("lessonId", form.lessonId);
        if (file) fd.append("file", file);
        await homeworkApi.create(fd);
        toast.success("Yaratildi");
      }
      setModal(false);
      loadHomework(selectedGroup);
    } catch (err) {
      toast.error(err.response?.data?.message ?? "Xatolik yuz berdi");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await homeworkApi.delete(confirm.id);
      toast.success("O'chirildi");
      setConfirm(null);
      loadHomework(selectedGroup);
    } catch {
      toast.error("O'chirib bo'lmadi");
    } finally {
      setDeleting(false);
    }
  };

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const columns = [
    { label: "#", key: "id", width: 50 },
    {
      label: "Uy ishi",
      render: (r) => <span style={{ fontWeight: 600 }}>{r.title}</span>,
    },
    { label: "Dars", render: (r) => r.lesson?.title ?? "—" },
    { label: "Yaratilgan", render: (r) => r.created_at?.slice(0, 10) },
    {
      label: "Fayl",
      render: (r) =>
        r.file ? (
          <a
            href={`/api/uploads/homework/${r.file}`}
            target="_blank"
            rel="noreferrer"
            style={{ color: "var(--blue)", fontSize: 12 }}
          >
            Yuklab olish
          </a>
        ) : (
          "—"
        ),
    },
    {
      label: "",
      width: 90,
      render: (r) => (
        <div style={{ display: "flex", gap: 4 }}>
          <Button
            size="sm"
            variant="secondary"
            icon={<Pencil size={12} />}
            onClick={() => openEdit(r)}
          >
            Tahrir
          </Button>
          <Button
            size="sm"
            variant="danger"
            icon={<Trash2 size={12} />}
            onClick={() => setConfirm(r)}
          ></Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Uy ishlari"
        subtitle="Guruh bo'yicha uy ishlarini boshqarish"
        action={
          <Button
            icon={<Plus size={14} />}
            onClick={openCreate}
            disabled={!selectedGroup}
          >
            Yangi uy ishi
          </Button>
        }
      />

      <div style={{ marginBottom: 14, maxWidth: 320 }}>
        <Select value={selectedGroup} onChange={handleGroupChange}>
          <option value="">Guruhni tanlang...</option>
          {groups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </Select>
      </div>

      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius)",
          boxShadow: "var(--shadow)",
        }}
      >
        <Table
          columns={columns}
          data={data}
          loading={loading}
          emptyText={selectedGroup ? "Uy ishlari yo'q" : "Guruh tanlang"}
        />
      </div>

      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title={editing ? "Uy ishini tahrirlash" : "Yangi uy ishi"}
        width={480}
      >
        <FormGroup label="Guruh">
          <Select
            value={form.groupId}
            onChange={(e) => {
              set("groupId")(e);
              loadLessons(e.target.value);
            }}
          >
            <option value="">Tanlang</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </Select>
        </FormGroup>
        <FormGroup label="Dars">
          <Select value={form.lessonId} onChange={set("lessonId")}>
            <option value="">Tanlang</option>
            {lessons.map((l) => (
              <option key={l.id} value={l.id}>
                {l.title}
              </option>
            ))}
          </Select>
        </FormGroup>
        <FormGroup label="Uy ishi mavzusi">
          <Input
            value={form.title}
            onChange={set("title")}
            placeholder="CSS layout mashqlari"
          />
        </FormGroup>
        {!editing && (
          <FormGroup label="Fayl (ixtiyoriy)">
            <Input type="file" onChange={(e) => setFile(e.target.files[0])} />
          </FormGroup>
        )}
        <div
          style={{
            display: "flex",
            gap: 8,
            justifyContent: "flex-end",
            marginTop: 4,
          }}
        >
          <Button variant="secondary" onClick={() => setModal(false)}>
            Bekor qilish
          </Button>
          <Button loading={saving} onClick={handleSave}>
            {editing ? "Saqlash" : "Yaratish"}
          </Button>
        </div>
      </Modal>

      <Confirm
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Uy ishini o'chirish"
        description={`"${confirm?.title}" uy ishini o'chirishni tasdiqlaysizmi?`}
      />
    </div>
  );
}
