// Ambil hanya field yang diizinkan dari body (mencegah user mengirim field sembarangan)
export function pick(body: any, allowed: string[]) {
  const result: Record<string, unknown> = {};
  for (const key of allowed) {
    if (body?.[key] !== undefined) result[key] = body[key];
  }
  return result;
}
