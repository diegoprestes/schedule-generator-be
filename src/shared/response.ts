export function ok<T>(data: T): { data: T } {
  return { data };
}

export function fail(error: string): { error: string } {
  return { error };
}
