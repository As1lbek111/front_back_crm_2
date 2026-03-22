import React, { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { usersApi, teachersApi, studentsApi, coursesApi, groupsApi } from '../api/services'
import { StatCard, Card } from '../components/ui'
import { Users, GraduationCap, School, BookOpen, UsersRound, TrendingUp } from 'lucide-react'
import styles from './Dashboard.module.css'

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState({ users: 0, teachers: 0, students: 0, courses: 0, groups: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.allSettled([
      usersApi.getAll(),
      teachersApi.getAll(),
      studentsApi.getAll(),
      coursesApi.getAll(),
      groupsApi.getAll(),
    ]).then(([u, t, s, c, g]) => {
      setStats({
        users: u.status === 'fulfilled' ? (u.value.data?.length ?? 0) : 0,
        teachers: t.status === 'fulfilled' ? (t.value.data?.length ?? 0) : 0,
        students: s.status === 'fulfilled' ? (s.value.data?.length ?? 0) : 0,
        courses: c.status === 'fulfilled' ? (c.value.data?.length ?? 0) : 0,
        groups: g.status === 'fulfilled' ? (g.value.data?.length ?? 0) : 0,
      })
      setLoading(false)
    })
  }, [])

  const hour = new Date().getHours()
  const greeting = hour < 12 ? "Xayrli tong" : hour < 17 ? "Xayrli kun" : "Xayrli kech"

  return (
    <div>
      <div className={styles.welcome}>
        <div>
          <h1 className={styles.welcomeTitle}>{greeting}, {user?.fullName?.split(' ')[0] ?? 'Admin'}! 👋</h1>
          <p className={styles.welcomeSub}>Tizim umumiy holati quyida ko'rsatilgan</p>
        </div>
        <div className={styles.dateBox}>
          {new Date().toLocaleDateString('uz-UZ', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      <div className={styles.statsGrid}>
        <StatCard label="Foydalanuvchilar" value={loading ? '—' : stats.users} icon={<Users size={20} />} color="blue" />
        <StatCard label="O'qituvchilar" value={loading ? '—' : stats.teachers} icon={<GraduationCap size={20} />} color="green" />
        <StatCard label="O'quvchilar" value={loading ? '—' : stats.students} icon={<School size={20} />} color="yellow" />
        <StatCard label="Kurslar" value={loading ? '—' : stats.courses} icon={<BookOpen size={20} />} color="red" />
        <StatCard label="Guruhlar" value={loading ? '—' : stats.groups} icon={<UsersRound size={20} />} color="blue" />
      </div>

      <div className={styles.infoGrid}>
        <Card padding>
          <div className={styles.infoTitle}>
            <TrendingUp size={16} />
            Tizim haqida
          </div>
          <div className={styles.infoList}>
            <div className={styles.infoRow}><span>Platforma</span><span>My CRM</span></div>
            <div className={styles.infoRow}><span>Versiya</span><span>1.0.0</span></div>
            <div className={styles.infoRow}><span>Sizning rolingiz</span><span>{user?.role}</span></div>
            <div className={styles.infoRow}><span>Status</span><span className={styles.activeStatus}>Faol</span></div>
          </div>
        </Card>
      </div>
    </div>
  )
}
