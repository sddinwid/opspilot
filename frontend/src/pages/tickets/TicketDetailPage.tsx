import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Link, useParams } from "react-router-dom";
import { z } from "zod";
import { api, extractApiError } from "../../lib/api";
import type { Customer, Ticket, TicketPriority, TicketStatus } from "../../types";

const statusOptions: TicketStatus[] = ["OPEN", "IN_PROGRESS", "CLOSED"];
const priorityOptions: TicketPriority[] = ["LOW", "MEDIUM", "HIGH"];

const updateTicketSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  customerId: z.coerce.number().int().positive(),
  assigneeUserId: z.string().optional(),
  status: z.enum(statusOptions),
  priority: z.enum(priorityOptions),
});

const noteSchema = z.object({
  content: z.string().min(1, "Note content is required"),
});

type TicketFormValues = z.infer<typeof updateTicketSchema>;
type NoteFormValues = z.infer<typeof noteSchema>;

export function TicketDetailPage() {
  const { id } = useParams();
  const ticketId = Number(id);
  const queryClient = useQueryClient();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const ticketQuery = useQuery({
    queryKey: ["tickets", ticketId],
    queryFn: async () => (await api.get<Ticket>(`/tickets/${ticketId}`)).data,
    enabled: Number.isFinite(ticketId),
  });

  const customersQuery = useQuery({
    queryKey: ["customers"],
    queryFn: async () => (await api.get<Customer[]>("/customers")).data,
  });

  const ticketDefaults = useMemo(
    () => ({
      title: ticketQuery.data?.title ?? "",
      description: ticketQuery.data?.description ?? "",
      customerId: ticketQuery.data?.customer.id ?? 0,
      assigneeUserId: ticketQuery.data?.assignee?.id.toString() ?? "",
      status: ticketQuery.data?.status ?? "OPEN",
      priority: ticketQuery.data?.priority ?? "MEDIUM",
    }),
    [ticketQuery.data],
  );

  const ticketForm = useForm<TicketFormValues>({ values: ticketDefaults });
  const noteForm = useForm<NoteFormValues>({ defaultValues: { content: "" } });

  const updateMutation = useMutation({
    mutationFn: async (values: TicketFormValues) =>
      (
        await api.put<Ticket>(`/tickets/${ticketId}`, {
          ...values,
          assigneeUserId: values.assigneeUserId ? Number(values.assigneeUserId) : null,
        })
      ).data,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["tickets", ticketId] });
      void queryClient.invalidateQueries({ queryKey: ["tickets"] });
      setErrorMessage(null);
    },
    onError: (mutationError) => setErrorMessage(extractApiError(mutationError, "Failed to update ticket")),
  });

  const addNoteMutation = useMutation({
    mutationFn: async (values: NoteFormValues) =>
      (
        await api.post(`/tickets/${ticketId}/notes`, {
          content: values.content,
        })
      ).data,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["tickets", ticketId] });
      noteForm.reset({ content: "" });
    },
    onError: (mutationError) => setErrorMessage(extractApiError(mutationError, "Failed to add note")),
  });

  const onSubmitTicket = ticketForm.handleSubmit((values) => {
    const parsed = updateTicketSchema.safeParse(values);
    if (!parsed.success) {
      setErrorMessage(parsed.error.issues[0]?.message ?? "Invalid ticket data");
      return;
    }
    updateMutation.mutate(parsed.data);
  });

  const onSubmitNote = noteForm.handleSubmit((values) => {
    const parsed = noteSchema.safeParse(values);
    if (!parsed.success) {
      setErrorMessage(parsed.error.issues[0]?.message ?? "Invalid note");
      return;
    }
    addNoteMutation.mutate(parsed.data);
  });

  if (!Number.isFinite(ticketId)) {
    return <p className="error-text">Invalid ticket id.</p>;
  }
  if (ticketQuery.isLoading) {
    return <p>Loading ticket...</p>;
  }
  if (ticketQuery.isError || !ticketQuery.data) {
    return (
      <div>
        <p className="error-text">{extractApiError(ticketQuery.error, "Failed to load ticket")}</p>
        <Link to="/tickets">Back to tickets</Link>
      </div>
    );
  }

  return (
    <div className="stack">
      <section className="card">
        <h2>Ticket #{ticketQuery.data.id}</h2>
        <form className="form grid-2" onSubmit={onSubmitTicket}>
          <label>
            Title
            <input type="text" {...ticketForm.register("title")} />
          </label>
          <label>
            Customer
            <select {...ticketForm.register("customerId")}>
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
            <textarea rows={4} {...ticketForm.register("description")} />
          </label>
          <label>
            Status
            <select {...ticketForm.register("status")}>
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
          <label>
            Priority
            <select {...ticketForm.register("priority")}>
              {priorityOptions.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
          </label>
          <label>
            Assignee user id (optional)
            <input type="text" {...ticketForm.register("assigneeUserId")} />
          </label>
          {errorMessage && <p className="error-text">{errorMessage}</p>}
          <div className="actions">
            <button type="submit" className="button" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? "Updating..." : "Save ticket"}
            </button>
            <Link className="button secondary" to="/tickets">
              Back
            </Link>
          </div>
        </form>
      </section>

      <section className="card">
        <h2>Notes</h2>
        <form className="form" onSubmit={onSubmitNote}>
          <label>
            Add note
            <textarea rows={3} {...noteForm.register("content")} />
          </label>
          <button type="submit" className="button" disabled={addNoteMutation.isPending}>
            {addNoteMutation.isPending ? "Saving..." : "Add note"}
          </button>
        </form>
        <ul className="list">
          {ticketQuery.data.notes.map((note) => (
            <li key={note.id}>
              <strong>
                {note.author.firstName} {note.author.lastName}
              </strong>
              : {note.content}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
