/**
 * An open form gets its own entry in the browser's history, on top of its screen's.
 * Back then closes the form, instead of leaving the screen underneath it.
 */
export const isFormEntry = (state: unknown) => Boolean((state as { form?: unknown } | null)?.form)

export function addFormEntry() {
  if (!isFormEntry(history.state)) history.pushState({ ...history.state, form: true }, '')
}

/** For a form closed by its own buttons, so its entry isn't left behind. */
export function removeFormEntry() {
  if (isFormEntry(history.state)) history.back()
}
