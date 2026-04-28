function StatCard({ label, value, helper }) {
  return (
    <article className="stat-card">
      <p>{label}</p>
      <h3>{value}</h3>
      <small>{helper}</small>
    </article>
  );
}

export default StatCard;

