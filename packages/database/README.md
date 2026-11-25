# @tick8s/database

PostgreSQL 17/Supabase migrations for Tick8's. Runtime clients must use the
Supavisor transaction pooler on port `6543` with a maximum pool of 10. Direct
port `5432` is reserved for controlled migration tooling only.
