export type FieldErrors = Record<string, string | undefined>;
type Issue = { path: PropertyKey[]; message: string };

export function validationErrors(issues: Issue[]): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of issues) {
    const name = String(issue.path[0] ?? "");
    if (name && !errors[name]) errors[name] = issue.message;
  }
  return errors;
}

export function focusInvalidField(form: HTMLFormElement, errors: FieldErrors) {
  for (const element of Array.from(form.elements)) {
    if (element instanceof HTMLElement && errors[element.getAttribute("name") ?? ""]) {
      element.focus();
      return;
    }
  }
}
