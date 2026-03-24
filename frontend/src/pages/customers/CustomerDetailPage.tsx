import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Link, useParams } from "react-router-dom";
import { z } from "zod";
import { api, extractApiError } from "../../lib/api";
import type { Customer } from "../../types";

const customerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email(),
  phone: z.string().optional(),
  company: z.string().optional(),
});

type CustomerFormValues = z.infer<typeof customerSchema>;

export function CustomerDetailPage() {
  const { id } = useParams();
  const customerId = Number(id);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const customerQuery = useQuery({
    queryKey: ["customers", customerId],
    queryFn: async () => (await api.get<Customer>(`/customers/${customerId}`)).data,
    enabled: Number.isFinite(customerId),
  });

  const defaults = useMemo(
    () => ({
      name: customerQuery.data?.name ?? "",
      email: customerQuery.data?.email ?? "",
      phone: customerQuery.data?.phone ?? "",
      company: customerQuery.data?.company ?? "",
    }),
    [customerQuery.data],
  );

  const { register, handleSubmit, formState, reset } = useForm<CustomerFormValues>({
    values: defaults,
  });

  const updateMutation = useMutation({
    mutationFn: async (values: CustomerFormValues) =>
      (await api.put<Customer>(`/customers/${customerId}`, values)).data,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["customers"] });
      void queryClient.invalidateQueries({ queryKey: ["customers", customerId] });
      setErrorMessage(null);
    },
    onError: (mutationError) => setErrorMessage(extractApiError(mutationError, "Failed to update customer")),
  });

  const onSubmit = handleSubmit((values) => {
    const parsed = customerSchema.safeParse(values);
    if (!parsed.success) {
      setErrorMessage(parsed.error.issues[0]?.message ?? "Invalid customer data");
      return;
    }
    updateMutation.mutate(parsed.data);
    reset(parsed.data);
  });

  if (!Number.isFinite(customerId)) {
    return <p className="error-text">Invalid customer id.</p>;
  }

  if (customerQuery.isLoading) {
    return <p>Loading customer...</p>;
  }

  if (customerQuery.isError || !customerQuery.data) {
    return (
      <div>
        <p className="error-text">{extractApiError(customerQuery.error, "Failed to load customer")}</p>
        <Link to="/customers">Back to customers</Link>
      </div>
    );
  }

  return (
    <section className="card">
      <h2>Edit customer</h2>
      <form className="form grid-2" onSubmit={onSubmit}>
        <label>
          Name
          <input type="text" {...register("name")} />
          {formState.errors.name && <small className="error-text">{formState.errors.name.message}</small>}
        </label>
        <label>
          Email
          <input type="email" {...register("email")} />
          {formState.errors.email && <small className="error-text">{formState.errors.email.message}</small>}
        </label>
        <label>
          Phone
          <input type="text" {...register("phone")} />
        </label>
        <label>
          Company
          <input type="text" {...register("company")} />
        </label>
        {errorMessage && <p className="error-text">{errorMessage}</p>}
        <div className="actions">
          <button type="submit" className="button" disabled={updateMutation.isPending}>
            {updateMutation.isPending ? "Updating..." : "Save changes"}
          </button>
          <Link className="button secondary" to="/customers">
            Back
          </Link>
        </div>
      </form>
    </section>
  );
}
