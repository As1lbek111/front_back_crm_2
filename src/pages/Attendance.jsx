import React, { useEffect, useState } from "react";
import { attendanceApi, groupsApi } from "../api/services";
import {
  Button,
  Table,
  PageHeader,
  Modal,
  Select,
  Badge,
} from "../components/ui";
import { Plus, CheckCircle, XCircle } from "lucide-react";
import toast from "react-hot-toast";

export default function AttendancePage() {
  const [groups, setGroups] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState("");
  const [selectedLesson, setSelectedLesson] = useState("");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(false);
  const [groupStudents, setGroupStudents] = useState([]);
  const [attendanceForm, setAttendanceForm] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    groupsApi
      .getAll()
      .then((r) => setGroups(r.data ?? []))
      .catch(() => {});
  }, []);

  const handleGroupChange = async (e) => {
    const v = e.target.value;
    setSelectedGroup(v);
    setSelectedLesson("");
    setData([]);
    if (!v) {
      setLessons([]);
      setGroupStudents([]);
      return;
    }
    try {
      const [ls, gs] = await Promise.all([
        groupsApi.getLessons(v),
        groupsApi.getStudents(v),
      ]);
      setLessons(ls.data ?? []);
      const students = gs.data ?? [];
      setGroupStudents(students);
    } catch {
      setLessons([]);
    }
  };

  const handleLessonChange = async (e) => {
    const v = e.target.value;
    setSelectedLesson(v);
    if (!v) {
      setData([]);
      return;
    }
    setLoading(true);
    try {
      const res = await attendanceApi.getByLesson(Number(v));
      setData(res.data ?? []);
    } catch {
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    const form = groupStudents.map((s) => ({
      studentId: s.id,
      name: s.fullName ?? s.email ?? `ID: ${s.id}`,
      isPresent: true,
    }));
    setAttendanceForm(form);
    setModal(true);
  };

  const handleSave = async () => {
    if (!selectedLesson) {
      toast.error("Darsni tanlang");
      return;
    }
    setSaving(true);
    try {
      await Promise.all(
        attendanceForm.map((a) =>
          attendanceApi.create({
            lessonId: Number(selectedLesson),
            studentId: Number(a.studentId),
            isPresent: Boolean(a.isPresent),
          }),
        ),
      );
      toast.success("Davomat saqlandi");
      setModal(false);
      handleLessonChange({ target: { value: selectedLesson } });
    } catch (err) {
      toast.error(err.response?.data?.message ?? "Xatolik yuz berdi");
    } finally {
      setSaving(false);
    }
  };

  const togglePresent = (studentId) => {
    setAttendanceForm((prev) =>
      prev.map((a) =>
        a.studentId === studentId ? { ...a, isPresent: !a.isPresent } : a,
      ),
    );
  };

  const columns = [
    { label: "#", key: "id", width: 50 },
    {
      label: "O'quvchi",
      render: (r) => (
        <span style={{ fontWeight: 500 }}>{r.student?.fullName ?? "—"}</span>
      ),
    },
    {
      label: "Holat",
      render: (r) =>
        r.isPresent ? (
          <Badge color="green">Keldi</Badge>
        ) : (
          <Badge color="red">Kelmadi</Badge>
        ),
    },
    { label: "Sana", render: (r) => r.created_at?.slice(0, 10) },
  ];

  return (
    <div>
      <PageHeader
        title="Davomat"
        subtitle="Dars davomatini boshqarish"
        action={
          <Button
            icon={<Plus size={14} />}
            onClick={openCreate}
            disabled={!selectedLesson}
          >
            Davomat olish
          </Button>
        }
      />

      <div style={{ display: "flex", gap: 12, marginBottom: 14 }}>
        <div style={{ maxWidth: 280, flex: 1 }}>
          <Select value={selectedGroup} onChange={handleGroupChange}>
            <option value="">Guruhni tanlang...</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </Select>
        </div>
        <div style={{ maxWidth: 280, flex: 1 }}>
          <Select
            value={selectedLesson}
            onChange={handleLessonChange}
            disabled={!selectedGroup}
          >
            <option value="">Darsni tanlang...</option>
            {lessons.map((l) => (
              <option key={l.id} value={l.id}>
                {l.title}
              </option>
            ))}
          </Select>
        </div>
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
          emptyText={
            selectedLesson ? "Davomat ma'lumoti yo'q" : "Guruh va dars tanlang"
          }
        />
      </div>

      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title="Davomat olish"
        width={480}
      >
        {attendanceForm.length === 0 ? (
          <p style={{ color: "var(--text3)", fontSize: 13, padding: "12px 0" }}>
            Guruhda o'quvchilar yo'q
          </p>
        ) : (
          attendanceForm.map((a) => (
            <div
              key={a.studentId}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "10px 0",
                borderBottom: "1px solid var(--border)",
              }}
            >
              <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{a.name}</div>
                <div style={{ fontSize: 11, color: "var(--text3)" }}>
                  ID: {a.studentId}
                </div>
              </div>
              <button
                type="button"
                onClick={() => togglePresent(a.studentId)}
                style={{
                  background: a.isPresent ? "var(--green-bg)" : "var(--red-bg)",
                  border: `1px solid ${a.isPresent ? "#c0e2cc" : "#f5c6c2"}`,
                  borderRadius: 6,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  fontSize: 12,
                  fontWeight: 600,
                  fontFamily: "Onest, sans-serif",
                  color: a.isPresent ? "var(--green)" : "var(--red)",
                  padding: "5px 10px",
                  transition: "all 0.15s",
                }}
              >
                {a.isPresent ? (
                  <CheckCircle size={14} />
                ) : (
                  <XCircle size={14} />
                )}
                {a.isPresent ? "Keldi" : "Kelmadi"}
              </button>
            </div>
          ))
        )}
        <div
          style={{
            display: "flex",
            gap: 8,
            justifyContent: "flex-end",
            marginTop: 16,
          }}
        >
          <Button variant="secondary" onClick={() => setModal(false)}>
            Bekor qilish
          </Button>
          <Button loading={saving} onClick={handleSave}>
            Saqlash
          </Button>
        </div>
      </Modal>
    </div>
  );
}
