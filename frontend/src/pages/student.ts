import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, apiGet, apiPatch, apiPost, apiPut } from "@/lib/api";
import type { Engine, Plan, Student, StudentProfileInput } from "@/lib/types";

const KEY = "nextgen_student_id";

/** One profile per browser: a random id persisted in localStorage. */
export function getStudentId(): string {
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(KEY, id);
  }
  return id;
}

export const studentKey = (id: string) => ["student", id] as const;
export const planKey = (id: string) => ["plan", id] as const;

const nullOn404 = async <T,>(fn: () => Promise<T>): Promise<T | null> => {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
};

export function useStudent() {
  const id = getStudentId();
  return useQuery({
    queryKey: studentKey(id),
    queryFn: () => nullOn404(() => apiGet<Student>(`/students/${id}`)),
    retry: false,
  });
}

export function usePlan() {
  const id = getStudentId();
  return useQuery({
    queryKey: planKey(id),
    queryFn: () => nullOn404(() => apiGet<Plan>(`/students/${id}/plan`)),
    retry: false,
    refetchInterval: (q) => (q.state.data?.status === "generating" ? 2500 : false),
  });
}

/** Save profile, then kick off plan generation. */
export function useSaveAndGenerate() {
  const qc = useQueryClient();
  const id = getStudentId();
  return useMutation({
    mutationFn: async ({ profile, engine }: { profile: StudentProfileInput; engine: Engine }) => {
      const student = await apiPut<Student>(`/students/${id}`, profile);
      const plan = await apiPost<Plan>(`/students/${id}/plan`, { engine });
      return { student, plan };
    },
    onSuccess: ({ student, plan }) => {
      qc.setQueryData(studentKey(id), student);
      qc.setQueryData(planKey(id), plan);
    },
  });
}

export function useRegenerate() {
  const qc = useQueryClient();
  const id = getStudentId();
  return useMutation({
    mutationFn: (engine: Engine) => apiPost<Plan>(`/students/${id}/plan`, { engine }),
    onSuccess: (plan) => qc.setQueryData(planKey(id), plan),
  });
}

export function useToggleTask() {
  const qc = useQueryClient();
  const id = getStudentId();
  return useMutation({
    mutationFn: ({ taskId, completed }: { taskId: string; completed: boolean }) =>
      apiPatch<Plan>(`/students/${id}/plan/tasks/${taskId}`, { completed }),
    onMutate: async ({ taskId, completed }) => {
      await qc.cancelQueries({ queryKey: planKey(id) });
      const prev = qc.getQueryData<Plan | null>(planKey(id));
      if (prev) {
        const ids = completed
          ? [...new Set([...prev.completed_task_ids, taskId])]
          : prev.completed_task_ids.filter((t) => t !== taskId);
        qc.setQueryData(planKey(id), { ...prev, completed_task_ids: ids });
      }
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(planKey(id), ctx.prev);
    },
    onSuccess: (plan) => qc.setQueryData(planKey(id), plan),
  });
}

export function useResetProgress() {
  const qc = useQueryClient();
  const id = getStudentId();
  return useMutation({
    mutationFn: () => apiPost<Plan>(`/students/${id}/plan/reset-progress`),
    onSuccess: (plan) => qc.setQueryData(planKey(id), plan),
  });
}
