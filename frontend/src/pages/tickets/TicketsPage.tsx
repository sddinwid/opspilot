import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { z } from "zod";
import { api, extractApiError } from "../../lib/api";
import type { Customer, Ticket, TicketPriority, TicketStatus } from "../../types";

const statusOptions: TicketStatus[] = ["OPEN", "IN_PROGRESS", "CLOSED"];
const priorityOptions: TicketPriority[] = ["LOW", "MEDIUM", "HIGH"];

const createTicketSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  customerId: z.coerce.number().int().positive(),
  assigneeUserId: z.string().optional(),
  status: z.enum(statusOptions),
  priority: z.enum(priorityOptions),
});

type TicketFormValues = z.infer<typeof createTicketSchema>;

export function TicketsPage() {
  const queryClient = useQueryClient();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const ticketsQuery = useQuery({
    queryKey: ["tickets"],
    queryFn: async () => (await api.get<Ticket[]>("/tickets")).data,
  });
  const customersQuery = useQuery({
    queryKey: ["customers"],
    queryFn: async () => (await api.get<Customer[]>("/customers")).data,
  });

  const { register, handleSubmit, reset, formState } = useForm<TicketFormValues>({
    defaultValues: {
      title: "",
      description: "",
      customerId: 0,
      assigneeUserId: "",
      status: "OPEN",
      priority: "MEDIUM",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (values: TicketFormValues) =>
      (
        await api.post<Ticket>("/tickets", {
          ...values,
          assigneeUserId: values.assigneeUserId ? Number(values.assigneeUserId) : null,
        })
      ).data,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["tickets"] });
      reset({
        title: "",
        description: "",
        customerId: 0,
        assigneeUserId: "",
        status: "OPEN",
        priority: "MEDIUM",
      });
      setErrorMessage(null);
    },
    onError: (mutationError) => setErrorMessage(extractApiError(mutationError, "Failed to create ticket")),
  });

  const onSubmit = handleSubmit((values) => {
    const parsed = createTicketSchema.safeParse(values);
    if (!parsed.success) {
      setErrorMessage(parsed.error.issues[0]?.message ?? "Invalid ticket data");
      return;
    }
    createMutation.mutate(parsed.data);
  });

  return (
    <div className="stack">
      <section className="card">
        <h2>Create ticket</h2>
        <form className="form grid-2" onSubmit={onSubmit}>
          <label>
            Title
            <input type="text" {...register("title")} />
            {formState.errors.title && <small className="error-text">{formState.errors.title.message}</small>}
          </label>
          <label>
            Customer
            <select {...register("customerId")}>
              <option value={0}>Select customer</option>
              {(customersQuery.data ?? []).map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name}
                </option>
              ))}
            </select>
          </label>
          <label className="full-width">
            Description
            <textarea rows={4} {...register("description")} />
            {formState.errors.description && (
              <small className="error-text">{formState.errors.description.message}</small>
            )}
          </label>
          <label>
            Priority
            <select {...register("priority")}>
              {priorityOptions.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
          </label>
          <label>
            Status
            <select {...register("status")}>
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
          <label>
            Assignee user id (optional)
            <input type="text" {...register("assigneeUserId")} />
          </label>
          {errorMessage && <p className="error-text">{errorMessage}</p>}
          <button type="submit" className="button" disabled={createMutation.isPending}>
            {createMutation.isPending ? "Saving..." : "Create ticket"}
          </button>
        </form>
      </section>

      <section className="card">
        <h2>Tickets</h2>
        {ticketsQuery.isLoading && <p>Loading tickets...</p>}
        {ticketsQuery.isError && (
          <p className="error-text">{extractApiError(ticketsQuery.error, "Failed to load tickets")}</p>
        )}
        {ticketsQuery.data && (
          <ul className="list">
            {ticketsQuery.data.map((ticket) => (
              <li key={ticket.id}>
                <Link to={`/tickets/${ticket.id}`}>
                  #{ticket.id} {ticket.title} - {ticket.status} / {ticket.priority}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
