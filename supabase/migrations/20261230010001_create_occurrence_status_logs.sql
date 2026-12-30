CREATE TABLE public.occurrence_status_logs (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    occurrence_id uuid NOT NULL REFERENCES public.occurrences(id) ON DELETE CASCADE,
    status text NOT NULL,
    marked_by_user_id uuid NOT NULL REFERENCES public.people(id) ON DELETE CASCADE,
    marked_at timestamptz NOT NULL DEFAULT now(),
    previous_status text,
    PRIMARY KEY (id)
);

CREATE INDEX idx_occurrence_status_logs_occurrence_id ON public.occurrence_status_logs (occurrence_id);
CREATE INDEX idx_occurrence_status_logs_marked_by_user_id ON public.occurrence_status_logs (marked_by_user_id);