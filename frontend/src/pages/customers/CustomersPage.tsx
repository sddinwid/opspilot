import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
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

export function CustomersPage() {
  const queryClient = useQueryClient();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["customers"],
    queryFn: async () => (await api.get<Customer[]>("/customers")).data,
  });

  const { register, handleSubmit, reset, formState } = useForm<CustomerFormValues>({
    defaultValues: { name: "", email: "", phone: "", company: "" },
  });

  const createMutation = useMutation({
    mutationFn: async (values: CustomerFormValues) => (await api.post<Customer>("/customers", values)).data,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["customers"] });
      reset();
      setErrorMessage(null);
    },
    onError: (mutationError) => setErrorMessage(extractApiError(mutationError, "Failed to create customer")),
  });

  const onSubmit = handleSubmit((values) => {
    const parsed = customerSchema.safeParse(values);
    if (!parsed.success) {
      setErrorMessage(parsed.error.issues[0]?.message ?? "Invalid customer data");
      return;
    }
    createMutation.mutate(parsed.data);
  });

  return (
    <div className="stack">
      <section className="card">
        <h2>Create customer</h2>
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
          <button type="submit" className="button" disabled={createMutation.isPending}>
            {createMutation.isPending ? "Saving..." : "Create customer"}
          </button>
        </form>
      </section>

      <section className="card">
        <h2>Customers</h2>
        {isLoading && <p>Loading customers...</p>}
        {isError && <p className="error-text">{extractApiError(error, "Failed to load customers")}</p>}
        {!isLoading && data && (
          <ul className="list">
            {data.map((customer) => (
              <li key={customer.id}>
                <Link to={`/customers/${customer.id}`}>
                  {customer.name} ({customer.email})
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
