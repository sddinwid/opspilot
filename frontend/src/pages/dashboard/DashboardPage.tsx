import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { api, extractApiError } from "../../lib/api";
import type { DashboardSummary } from "../../types";

export function DashboardPage() {
  const summaryQuery = useQuery({
    queryKey: ["dashboard", "summary"],
    queryFn: async () => (await api.get<DashboardSummary>("/dashboard/summary")).data,
  });

  if (summaryQuery.isLoading) {
    return <p>Loading dashboard...</p>;
  }

  if (summaryQuery.isError || !summaryQuery.data) {
    return <p className="error-text">{extractApiError(summaryQuery.error, "Failed to load dashboard")}</p>;
  }

  const statusEntries = Object.entries(summaryQuery.data.ticketsByStatus);

  return (
    <div className="stack">
      <section className="grid-3">
        <article className="card">
          <h3>Total tickets</h3>
          <p className="metric">{summaryQuery.data.totalTickets}</p>
        </article>
        {statusEntries.map(([status, count]) => (
          <article className="card" key={status}>
            <h3>{status}</h3>
            <p className="metric">{count}</p>
          </article>
        ))}
      </section>
      <section className="card">
        <h2>Recent tickets</h2>
        <ul className="list">
          {summaryQuery.data.recentTickets.map((ticket) => (
            <li key={ticket.id}>
              <Link to={`/tickets/${ticket.id}`}>
                #{ticket.id} {ticket.title} - {ticket.status}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
