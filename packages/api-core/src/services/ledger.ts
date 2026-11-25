import type { Pool } from "pg";
export class CashLedgerService {
  constructor(private readonly db: Pool) {}
  async recordCashSale(input: {
    organizationId: string;
    debitAccountId: string;
    creditAccountId: string;
    amountInr: number;
    orderId: string;
    idempotencyKey: string;
    notes: string;
  }): Promise<string> {
    const result = await this.db.query<{ id: string }>(
      "SELECT public.record_cash_transfer($1,$2,$3,$4,$5,$6,$7) AS id",
      [
        input.organizationId,
        input.debitAccountId,
        input.creditAccountId,
        input.amountInr,
        input.orderId,
        input.idempotencyKey,
        input.notes,
      ],
    );
    const id = result.rows[0]?.id;
    if (!id) throw new Error("Ledger transfer was not recorded");
    return id;
  }
}
