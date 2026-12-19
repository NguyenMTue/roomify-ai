/** Format a numeric amount in Vietnamese Dong (e.g. `1.250.000 ₫`). */
export function formatVND(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `${new Intl.NumberFormat("vi-VN").format(safeAmount)} ₫`;
}
