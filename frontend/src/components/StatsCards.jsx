export default function StatsCards({ stats }) {
  const safeStats = stats || {
    total: 0,
    open: 0,
    investigating: 0,
    resolved: 0,
    criticalActive: 0,
    overdueSla: 0,
    resolutionRate: 0,
  };

  const cards = [
    {
      label: 'Total Incidents',
      value: safeStats.total,
      hint: `${safeStats.criticalActive} critical active`,
      tone: 'neutral',
    },
    {
      label: 'Open',
      value: safeStats.open,
      hint: 'Awaiting triage',
      tone: 'open',
    },
    {
      label: 'Investigating',
      value: safeStats.investigating,
      hint: 'Active engineering response',
      tone: 'investigating',
    },
    {
      label: 'Resolved',
      value: safeStats.resolved,
      hint: `${safeStats.resolutionRate}% resolution rate`,
      tone: 'resolved',
    },
    {
      label: 'Overdue SLA',
      value: safeStats.overdueSla,
      hint: safeStats.overdueSla > 0 ? 'Requires immediate attention' : 'All SLAs on track',
      tone: safeStats.overdueSla > 0 ? 'critical' : 'neutral',
    },
  ];

  return (
    <section className="stats-grid" aria-label="Incident summary metrics">
      {cards.map((card) => (
        <div key={card.label} className={`stat-card stat-card-${card.tone}`}>
          <div className="stat-label">{card.label}</div>
          <div className="stat-value">{card.value}</div>
          <div className="stat-hint">{card.hint}</div>
        </div>
      ))}
    </section>
  );
}
