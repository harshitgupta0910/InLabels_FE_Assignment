type AnyFn = (...args: unknown[]) => unknown

export interface DebouncedFn<T extends AnyFn> {
  (...args: Parameters<T>): void
  cancel(): void
}

export function debounce<T extends AnyFn>(fn: T, delay: number): DebouncedFn<T> {
  let timer: ReturnType<typeof setTimeout> | undefined

  const debounced = (...args: Parameters<T>) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }

  debounced.cancel = () => clearTimeout(timer)

  return debounced as DebouncedFn<T>
}
