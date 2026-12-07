export default function Alert({ error, ok }) {
  const e = Array.isArray(error) ? error[0] : error;
  const o = Array.isArray(ok) ? ok[0] : ok;
  if (!e && !o) return null;
  return (
    <div className={`alert ${e ? 'alert-error' : 'alert-ok'}`} role="alert">
      {e || o}
    </div>
  );
}
