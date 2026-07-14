export function removeSentenceDots(value = "") {
  return String(value).replace(/\s*[.]+$/g, "");
}
