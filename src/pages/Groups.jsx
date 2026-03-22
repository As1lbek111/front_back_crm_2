import React, { useEffect, useState } from "react";
import {
  groupsApi,
  teachersApi,
  coursesApi,
  roomsApi,
  studentsApi,
  studentGroupApi,
} from "../api/services";
import {
  Button,
  Table,
  PageHeader,
  Modal,
  FormGroup,
  Input,
  Select,
  Badge,
  Confirm,
} from "../components/ui";
import { Plus, Pencil, Trash2, Users } from "lucide-react";
import toast from "react-hot-toast";

const WEEKDAYS = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
];
const WEEKDAY_LABELS = {
  MONDAY: "Du",
  TUESDAY: "Se",
  WEDNESDAY: "Ch",
  THURSDAY: "Pa",
  FRIDAY: "Ju",
  SATURDAY: "Sh",
  SUNDAY: "Ya",
};
const STATUS_COLORS = { ACTIVE: "green", INACTIVE: "red", FREEZE: "yellow" };
const STATUS_LABELS = {
  ACTIVE: "Faol",
  INACTIVE: "Nofaol",
  FREEZE: "Muzlatilgan",
};
const empty = {
  name: "",
  teacherId: "",
  courseId: "",
  roomId: "",
  startDate: "",
  startTime: "",
  weekDays: [],
};

export default function GroupsPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [teachers, setTeachers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [studentsModal, setStudentsModal] = useState(null);
  const [groupStudents, setGroupStudents] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [addStudentId, setAddStudentId] = useState("");
  const [addingStudent, setAddingStudent] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [g, t, c, r] = await Promise.all([
        groupsApi.getAll(),
        teachersApi.getAll(),
        coursesApi.getAll(),
        roomsApi.getAll(),
      ]);
      setData(g.data ?? []);
      setTeachers(t.data ?? []);
      setCourses(c.data ?? []);
      setRooms(r.data ?? []);
    } catch {
      toast.error("Ma'lumot yuklanmadi");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(empty);
    setModal(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      name: row.name ?? "",
      teacherId: row.teacherId ?? "",
      courseId: row.courseId ?? "",
      roomId: row.roomId ?? "",
      startDate: row.startDate?.slice(0, 10) ?? "",
      startTime: row.startTime ?? "",
      weekDays: row.weekDays ?? [],
    });
    setModal(true);
  };

  const toggleWeekDay = (day) => {
    setForm((f) => ({
      ...f,
      weekDays: f.weekDays.includes(day)
        ? f.weekDays.filter((d) => d !== day)
        : [...f.weekDays, day],
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        teacherId: Number(form.teacherId),
        courseId: Number(form.courseId),
        roomId: Number(form.roomId),
        startDate: form.startDate,
        startTime: form.startTime,
        weekDays: form.weekDays,
      };
      if (editing) {
        await groupsApi.update(editing.id, payload);
        toast.success("Yangilandi");
      } else {
        await groupsApi.create(payload);
        toast.success("Yaratildi");
      }
      setModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message ?? "Xatolik yuz berdi");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await groupsApi.delete(confirm.id);
      toast.success("O'chirildi");
      setConfirm(null);
      load();
    } catch {
      toast.error("O'chirib bo'lmadi");
    } finally {
      setDeleting(false);
    }
  };

  const openStudents = async (group) => {
    setStudentsModal(group);
    try {
      const [gs, all] = await Promise.all([
        groupsApi.getStudents(group.id),
        studentsApi.getAll(),
      ]);
      setGroupStudents(gs.data ?? []);
      setAllStudents(all.data ?? []);
    } catch {
      toast.error("O'quvchilar yuklanmadi");
    }
  };

  const handleAddStudent = async () => {
    if (!addStudentId) return;
    setAddingStudent(true);
    try {
      await studentGroupApi.create({
        groupId: Number(studentsModal.id),
        studentId: Number(addStudentId),
      });
      toast.success("O'quvchi qo'shildi");
      const res = await groupsApi.getStudents(studentsModal.id);
      setGroupStudents(res.data ?? []);
      setAddStudentId("");
    } catch (err) {
      toast.error(err.response?.data?.message ?? "Xatolik yuz berdi");
    } finally {
      setAddingStudent(false);
    }
  };

  const handleRemoveStudent = async (sgId) => {
    try {
      await studentGroupApi.delete(sgId);
      toast.success("O'chirildi");
      const res = await groupsApi.getStudents(studentsModal.id);
      setGroupStudents(res.data ?? []);
    } catch {
      toast.error("O'chirib bo'lmadi");
    }
  };

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const columns = [
    { label: "#", key: "id", width: 50 },
    {
      label: "Guruh nomi",
      render: (r) => <span style={{ fontWeight: 600 }}>{r.name}</span>,
    },
    { label: "O'qituvchi", render: (r) => r.teacher?.fullName ?? "—" },
    { label: "Kurs", render: (r) => r.course?.name ?? "—" },
    { label: "Xona", render: (r) => r.room?.name ?? "—" },
    {
      label: "Kunlar",
      render: (r) =>
        (r.weekDays ?? []).map((d) => WEEKDAY_LABELS[d]).join(", "),
    },
    { label: "Vaqt", render: (r) => r.startTime },
    {
      label: "Status",
      render: (r) => (
        <Badge color={STATUS_COLORS[r.status]}>
          {STATUS_LABELS[r.status] ?? r.status}
        </Badge>
      ),
    },
    {
      label: "",
      width: 130,
      render: (r) => (
        <div style={{ display: "flex", gap: 4 }}>
          <Button
            size="sm"
            variant="secondary"
            icon={<Users size={12} />}
            onClick={() => openStudents(r)}
          ></Button>
          <Button
            size="sm"
            variant="secondary"
            icon={<Pencil size={12} />}
            onClick={() => openEdit(r)}
          ></Button>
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

  const availableStudents = allStudents.filter(
    (s) =>
      !groupStudents.find((gs) => (gs.student?.id ?? gs.studentId) === s.id),
  );

  return (
    <div>
      <PageHeader
        title="Guruhlar"
        subtitle="Barcha guruhlarni boshqarish"
        action={
          <Button icon={<Plus size={14} />} onClick={openCreate}>
            Yangi guruh
          </Button>
        }
      />

      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius)",
          boxShadow: "var(--shadow)",
        }}
      >
        <Table columns={columns} data={data} loading={loading} />
      </div>

      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title={editing ? "Guruhni tahrirlash" : "Yangi guruh"}
        width={540}
      >
        <FormGroup label="Guruh nomi">
          <Input
            value={form.name}
            onChange={set("name")}
            placeholder="G01-React"
          />
        </FormGroup>
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <FormGroup label="O'qituvchi">
            <Select value={form.teacherId} onChange={set("teacherId")}>
              <option value="">Tanlang</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.fullName}
                </option>
              ))}
            </Select>
          </FormGroup>
          <FormGroup label="Kurs">
            <Select value={form.courseId} onChange={set("courseId")}>
              <option value="">Tanlang</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </FormGroup>
        </div>
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <FormGroup label="Xona">
            <Select value={form.roomId} onChange={set("roomId")}>
              <option value="">Tanlang</option>
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </Select>
          </FormGroup>
          <FormGroup label="Boshlanish sanasi">
            <Input
              type="date"
              value={form.startDate}
              onChange={set("startDate")}
            />
          </FormGroup>
        </div>
        <FormGroup label="Dars vaqti">
          <Input
            type="time"
            value={form.startTime}
            onChange={set("startTime")}
          />
        </FormGroup>
        <FormGroup label="Hafta kunlari">
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {WEEKDAYS.map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => toggleWeekDay(day)}
                style={{
                  padding: "5px 10px",
                  borderRadius: 6,
                  fontSize: 12,
                  fontWeight: 600,
                  border: "1px solid",
                  cursor: "pointer",
                  fontFamily: "Onest, sans-serif",
                  background: form.weekDays.includes(day)
                    ? "var(--accent)"
                    : "var(--surface)",
                  color: form.weekDays.includes(day) ? "white" : "var(--text2)",
                  borderColor: form.weekDays.includes(day)
                    ? "var(--accent)"
                    : "var(--border)",
                }}
              >
                {WEEKDAY_LABELS[day]}
              </button>
            ))}
          </div>
        </FormGroup>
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

      <Modal
        open={!!studentsModal}
        onClose={() => setStudentsModal(null)}
        title={`"${studentsModal?.name}" guruhi o'quvchilari`}
        width={520}
      >
        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          <Select
            value={addStudentId}
            onChange={(e) => setAddStudentId(e.target.value)}
            style={{ flex: 1 }}
          >
            <option value="">O'quvchi tanlang...</option>
            {availableStudents.map((s) => (
              <option key={s.id} value={s.id}>
                {s.fullName} — {s.email}
              </option>
            ))}
          </Select>
          <Button
            loading={addingStudent}
            onClick={handleAddStudent}
            icon={<Plus size={13} />}
          >
            Qo'shish
          </Button>
        </div>
        {groupStudents.length === 0 ? (
          <p
            style={{
              color: "var(--text3)",
              fontSize: 13,
              textAlign: "center",
              padding: "20px 0",
            }}
          >
            Hali o'quvchi yo'q
          </p>
        ) : (
          groupStudents.map((gs, i) => {
            const s = gs.student ?? gs;
            return (
              <div
                key={gs.id ?? i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "8px 0",
                  borderBottom: "1px solid var(--border)",
                }}
              >
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>
                    {s.fullName}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--text3)" }}>
                    {s.email}
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="danger"
                  icon={<Trash2 size={12} />}
                  onClick={() => handleRemoveStudent(gs.id)}
                ></Button>
              </div>
            );
          })
        )}
      </Modal>

      <Confirm
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Guruhni o'chirish"
        description={`"${confirm?.name}" guruhini o'chirishni tasdiqlaysizmi?`}
      />
    </div>
  );
}
