import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { z } from "zod";
import { api, extractApiError } from "../../lib/api";
import type { KnowledgeArticle } from "../../types";

const articleSchema = z.object({
  title: z.string().min(1, "Title is required"),
  content: z.string().min(1, "Content is required"),
  published: z.boolean(),
});

type ArticleFormValues = z.infer<typeof articleSchema>;

export function ArticlesPage() {
  const queryClient = useQueryClient();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const articlesQuery = useQuery({
    queryKey: ["articles"],
    queryFn: async () => (await api.get<KnowledgeArticle[]>("/articles")).data,
  });

  const { register, handleSubmit, reset } = useForm<ArticleFormValues>({
    defaultValues: { title: "", content: "", published: true },
  });

  const createMutation = useMutation({
    mutationFn: async (values: ArticleFormValues) =>
      (await api.post<KnowledgeArticle>("/articles", values)).data,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["articles"] });
      reset({ title: "", content: "", published: true });
      setErrorMessage(null);
    },
    onError: (mutationError) => setErrorMessage(extractApiError(mutationError, "Failed to create article")),
  });

  const onSubmit = handleSubmit((values) => {
    const parsed = articleSchema.safeParse(values);
    if (!parsed.success) {
      setErrorMessage(parsed.error.issues[0]?.message ?? "Invalid article data");
      return;
    }
    createMutation.mutate(parsed.data);
  });

  return (
    <div className="stack">
      <section className="card">
        <h2>Create knowledge article</h2>
        <form className="form" onSubmit={onSubmit}>
          <label>
            Title
            <input type="text" {...register("title")} />
          </label>
          <label>
            Content
            <textarea rows={6} {...register("content")} />
          </label>
          <label className="checkbox">
            <input type="checkbox" {...register("published")} />
            Published
          </label>
          {errorMessage && <p className="error-text">{errorMessage}</p>}
          <button className="button" type="submit" disabled={createMutation.isPending}>
            {createMutation.isPending ? "Saving..." : "Create article"}
          </button>
        </form>
      </section>

      <section className="card">
        <h2>Articles</h2>
        {articlesQuery.isLoading && <p>Loading articles...</p>}
        {articlesQuery.isError && (
          <p className="error-text">{extractApiError(articlesQuery.error, "Failed to load articles")}</p>
        )}
        {articlesQuery.data && (
          <ul className="list">
            {articlesQuery.data.map((article) => (
              <li key={article.id}>
                <Link to={`/articles/${article.id}`}>{article.title}</Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
