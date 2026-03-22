import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { authApi } from "../api/services";
import toast from "react-hot-toast";
import styles from "./Login.module.css";
import illustration from "../assets/for-erp-crm.svg";

export default function LoginPage() {
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { login: authLogin } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authApi.loginAdmin({ login, password });
      const { accessToken, role } = res.data;
      authLogin(accessToken, { email: login, role });
      toast.success("Xush kelibsiz!");
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.message ?? "Login yoki parol noto'g'ri");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.left}>
        <div className={styles.leftContent}>
          <div className={styles.brand}>
            <div className={styles.brandIcon}>N</div>
            <span className={styles.brandName}>My CRM</span>
          </div>
          <h1 className={styles.headline}>
            O'qitish va boshqarish
            <br />
            bir joyda
          </h1>
          <p className={styles.desc}>
            Zamonaviy ta'lim boshqaruv tizimi — o'quvchilar, o'qituvchilar va
            guruhlarni osongina boshqaring.
          </p>
          <img
            src={illustration}
            alt="illustration"
            className={styles.illustration}
          />
        </div>
      </div>

      <div className={styles.right}>
        <div className={styles.card}>
          <h2 className={styles.title}>Kirish</h2>
          <p className={styles.sub}>Admin paneliga xush kelibsiz</p>

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.group}>
              <label className={styles.label}>Email</label>
              <input
                className={styles.input}
                type="text"
                placeholder="admin@najot.uz"
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                required
              />
            </div>

            <div className={styles.group}>
              <label className={styles.label}>Parol</label>
              <input
                className={styles.input}
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className={styles.btn} disabled={loading}>
              {loading ? <span className={styles.spinner} /> : null}
              {loading ? "Kirish..." : "Kirish"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
