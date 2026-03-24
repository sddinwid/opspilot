import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Link, useParams } from "react-router-dom";
import { z } from "zod";
import { api, extractApiError } from "../../lib/api";
import type { KnowledgeArticle } from "../../types";

const articleSchema = z.object({
  title: z.string().min(1, "Title is required"),
  content: z.string().min(1, "Content is required"),
  published: z.boolean(),
});

type ArticleFormValues = z.infer<typeof articleSchema>;

export function ArticleDetailPage() {
  const { id } = useParams();
  const articleId = Number(id);
  const queryClient = useQueryClient();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const articleQuery = useQuery({
    queryKey: ["articles", articleId],
    queryFn: async () => (await api.get<KnowledgeArticle>(`/articles/${articleId}`)).data,
    enabled: Number.isFinite(articleId),
  });

  const defaults = useMemo(
    () => ({
      title: articleQuery.data?.title ?? "",
      content: articleQuery.data?.content ?? "",
      published: articleQuery.data?.published ?? true,
    }),
    [articleQuery.data],
  );

  const { register, handleSubmit } = useForm<ArticleFormValues>({
    values: defaults,
  });

  const updateMutation = useMutation({
    mutationFn: async (values: ArticleFormValues) =>
      (await api.put<KnowledgeArticle>(`/articles/${articleId}`, values)).data,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["articles"] });
      void queryClient.invalidateQueries({ queryKey: ["articles", articleId] });
      setErrorMessage(null);
    },
    onError: (mutationError) => setErrorMessage(extractApiError(mutationError, "Failed to update article")),
  });

  const onSubmit = handleSubmit((values) => {
    const parsed = articleSchema.safeParse(values);
    if (!parsed.success) {
      setErrorMessage(parsed.error.issues[0]?.message ?? "Invalid article data");
      return;
    }
    updateMutation.mutate(parsed.data);
  });

  if (!Number.isFinite(articleId)) {
    return <p className="error-text">Invalid article id.</p>;
  }

  if (articleQuery.isLoading) {
    return <p>Loading article...</p>;
  }

  if (articleQuery.isError || !articleQuery.data) {
    return (
      <div>
        <p className="error-text">{extractApiError(articleQuery.error, "Failed to load article")}</p>
        <Link to="/articles">Back to articles</Link>
      </div>
    );
  }

  return (
    <section className="card">
      <h2>Edit article</h2>
      <form className="form" onSubmit={onSubmit}>
        <label>
          Title
          <input type="text" {...register("title")} />
        </label>
        <label>
          Content
          <textarea rows={8} {...register("content")} />
        </label>
        <label className="checkbox">
          <input type="checkbox" {...register("published")} />
          Published
        </label>
        {errorMessage && <p className="error-text">{errorMessage}</p>}
        <div className="actions">
          <button className="button" type="submit" disabled={updateMutation.isPending}>
            {updateMutation.isPending ? "Updating..." : "Save article"}
          </button>
          <Link to="/articles" className="button secondary">
            Back
          </Link>
        </div>
      </form>
    </section>
  );
}
