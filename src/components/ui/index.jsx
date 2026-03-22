import React from "react";
import { Loader2, X, ChevronDown } from "lucide-react";
import styles from "./ui.module.css";

export function Button({
  children,
  variant = "primary",
  size = "md",
  loading,
  icon,
  className = "",
  ...props
}) {
  return (
    <button
      className={`${styles.btn} ${styles[variant]} ${styles[size]} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? <Loader2 size={14} className={styles.spin} /> : icon}
      {children}
    </button>
  );
}

export function Badge({ children, color = "gray" }) {
  return (
    <span className={`${styles.badge} ${styles["badge-" + color]}`}>
      {children}
    </span>
  );
}

export function Card({ children, className = "", padding = true }) {
  return (
    <div
      className={`${styles.card} ${padding ? styles.cardPad : ""} ${className}`}
    >
      {children}
    </div>
  );
}

export function Modal({ open, onClose, title, children, width = 480 }) {
  if (!open) return null;
  return (
    <div className={styles.overlay} onClick={onClose}>
      <div
        className={styles.modal}
        style={{ width }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.modalHeader}>
          <span className={styles.modalTitle}>{title}</span>
          <button className={styles.modalClose} onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        <div className={styles.modalBody}>{children}</div>
      </div>
    </div>
  );
}

export function Table({
  columns,
  data: rawData,
  loading,
  emptyText = "Ma'lumot yo'q",
}) {
  const data = Array.isArray(rawData) ? rawData : [];
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map((col, i) => (
              <th key={i} style={{ width: col.width }}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={columns.length} className={styles.tableLoading}>
                <Loader2 size={20} className={styles.spin} />
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className={styles.tableEmpty}>
                {emptyText}
              </td>
            </tr>
          ) : (
            data.map((row, i) => (
              <tr key={row.id ?? i}>
                {columns.map((col, j) => (
                  <td key={j}>{col.render ? col.render(row) : row[col.key]}</td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export function FormGroup({ label, children, error }) {
  return (
    <div className={styles.formGroup}>
      {label && <label className={styles.label}>{label}</label>}
      {children}
      {error && <span className={styles.fieldError}>{error}</span>}
    </div>
  );
}

export function Input({ ...props }) {
  return <input className={styles.input} {...props} />;
}

export function Select({ children, ...props }) {
  return (
    <div className={styles.selectWrap}>
      <select className={styles.select} {...props}>
        {children}
      </select>
      <ChevronDown size={14} className={styles.selectArrow} />
    </div>
  );
}

export function Textarea({ ...props }) {
  return <textarea className={styles.textarea} rows={3} {...props} />;
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className={styles.pageHeader}>
      <div>
        <h1 className={styles.pageTitle}>{title}</h1>
        {subtitle && <p className={styles.pageSub}>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Confirm({
  open,
  onClose,
  onConfirm,
  title,
  description,
  loading,
}) {
  if (!open) return null;
  return (
    <div className={styles.overlay} onClick={onClose}>
      <div
        className={styles.modal}
        style={{ width: 400 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.modalHeader}>
          <span className={styles.modalTitle}>{title}</span>
          <button className={styles.modalClose} onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        <div className={styles.modalBody}>
          <p style={{ color: "var(--text2)", fontSize: 14, marginBottom: 20 }}>
            {description}
          </p>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Button variant="secondary" onClick={onClose}>
              Bekor qilish
            </Button>
            <Button variant="danger" loading={loading} onClick={onConfirm}>
              O'chirish
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function StatCard({ label, value, icon, color = "blue" }) {
  return (
    <div className={styles.statCard}>
      <div className={`${styles.statIcon} ${styles["statIcon-" + color]}`}>
        {icon}
      </div>
      <div>
        <div className={styles.statValue}>{value}</div>
        <div className={styles.statLabel}>{label}</div>
      </div>
    </div>
  );
}
