# Docile API (Gateway Hodie)
- Phase 1 targets QA only: the production URL is absent from code and the table check rejects any other environment; enable production only after Docile/nstech confirm QA and the owner authorizes.
- Use `nfe/entrega` for delivery, `nfe/canhoto` for the POD and `nfe/agendamento` for the scheduled date; never `nfe/ocorrencia` as a substitute, because it neither closes the invoice nor stores the date.
- The queue is filled by a read-only scan of baixas/agendamentos (no triggers on operational tables) from the phase start date, with no backfill; the original photo is sent unchanged.
- Send the POD only after the same invoice's delivery was accepted; failed rows are never retried automatically.
