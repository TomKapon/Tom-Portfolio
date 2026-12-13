export const maxContactBytes = 12_000;

export function serializeContact(form: HTMLFormElement) {
  const fields = new FormData(form);
  return JSON.stringify({
    name: fields.get("name"),
    email: fields.get("email"),
    message: fields.get("message"),
    website: fields.get("website"),
  });
}
