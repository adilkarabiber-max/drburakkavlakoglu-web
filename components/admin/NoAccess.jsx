export default function NoAccess({ email }) {
  return (
    <div className="card" style={{ maxWidth: 560 }}>
      <h1 className="h1">Henüz erişim yetkiniz yok</h1>
      <p className="muted">
        {email} hesabıyla giriş yaptınız, ancak bu hesaba henüz bir rol atanmadı. Bir yönetici size “Danışman”, “Editör” veya
        “Yönetici” rolü verdiğinde paneli kullanabilirsiniz.
      </p>
    </div>
  );
}
