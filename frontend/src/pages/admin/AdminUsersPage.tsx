import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, extractApiError } from "../../lib/api";
import type { User, UserRole } from "../../types";

const roleOptions: UserRole[] = ["ADMIN", "AGENT"];

export function AdminUsersPage() {
  const queryClient = useQueryClient();
  const usersQuery = useQuery({
    queryKey: ["admin", "users"],
    queryFn: async () => (await api.get<User[]>("/admin/users")).data,
  });

  const updateRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: number; role: UserRole }) =>
      (
        await api.patch<User>(`/admin/users/${userId}/role`, {
          role,
        })
      ).data,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["admin", "users"] }),
  });

  const updateActiveMutation = useMutation({
    mutationFn: async ({ userId, active }: { userId: number; active: boolean }) =>
      (
        await api.patch<User>(`/admin/users/${userId}/active`, {
          active,
        })
      ).data,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["admin", "users"] }),
  });

  if (usersQuery.isLoading) {
    return <p>Loading users...</p>;
  }

  if (usersQuery.isError) {
    return <p className="error-text">{extractApiError(usersQuery.error, "Failed to load admin users")}</p>;
  }

  return (
    <section className="card">
      <h2>Admin users</h2>
      <p>Only ADMIN users can access this page.</p>
      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Active</th>
          </tr>
        </thead>
        <tbody>
          {(usersQuery.data ?? []).map((user) => (
            <tr key={user.id}>
              <td>
                {user.firstName} {user.lastName}
              </td>
              <td>{user.email}</td>
              <td>
                <select
                  value={user.role}
                  onChange={(event) =>
                    updateRoleMutation.mutate({ userId: user.id, role: event.target.value as UserRole })
                  }
                >
                  {roleOptions.map((role) => (
                    <option value={role} key={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </td>
              <td>
                <input
                  type="checkbox"
                  checked={user.active}
                  onChange={(event) =>
                    updateActiveMutation.mutate({ userId: user.id, active: event.target.checked })
                  }
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
