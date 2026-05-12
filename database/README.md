# Database

Local Postgres for storing simulations, workloads, and metrics.

## Start Postgres
```
docker compose up -d
```

## Apply Schema
```
psql postgres://nexusos:nexusos@localhost:5432/nexusos -f schema.sql
```
