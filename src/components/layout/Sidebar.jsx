import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  LayoutDashboard, Users, GraduationCap, BookOpen,
  School, DoorOpen, UsersRound, CalendarCheck,
  FileText, LogOut, BookCheck
} from 'lucide-react'
import styles from './Sidebar.module.css'

const navItems = [
  { to: '/', icon: <LayoutDashboard size={16} />, label: 'Boshqaruv' },
  { to: '/users', icon: <Users size={16} />, label: 'Foydalanuvchilar' },
  { to: '/teachers', icon: <GraduationCap size={16} />, label: "O'qituvchilar" },
  { to: '/students', icon: <School size={16} />, label: "O'quvchilar" },
  { to: '/courses', icon: <BookOpen size={16} />, label: 'Kurslar' },
  { to: '/rooms', icon: <DoorOpen size={16} />, label: 'Xonalar' },
  { to: '/groups', icon: <UsersRound size={16} />, label: 'Guruhlar' },
  { to: '/lessons', icon: <CalendarCheck size={16} />, label: 'Darslar' },
  { to: '/homework', icon: <FileText size={16} />, label: "Uy ishi" },
  { to: '/attendance', icon: <BookCheck size={16} />, label: 'Davomat' },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <div className={styles.logoIcon}>N</div>
        <div>
          <div className={styles.logoName}>My CRM</div>
          <div className={styles.logoRole}>Admin Panel</div>
        </div>
      </div>

      <nav className={styles.nav}>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `${styles.navItem} ${isActive ? styles.active : ''}`
            }
          >
            {item.icon}
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className={styles.bottom}>
        <div className={styles.userInfo}>
          <div className={styles.userAvatar}>
            {user?.fullName?.[0] ?? 'A'}
          </div>
          <div className={styles.userMeta}>
            <div className={styles.userName}>{user?.fullName ?? 'Admin'}</div>
            <div className={styles.userRole}>{user?.role ?? 'ADMIN'}</div>
          </div>
        </div>
        <button className={styles.logoutBtn} onClick={handleLogout} title="Chiqish">
          <LogOut size={15} />
        </button>
      </div>
    </aside>
  )
}
