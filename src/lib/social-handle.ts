export function socialHandleError(value: string) {
  const input = value.trim();
  if (!input) return "A social handle is required so we can contact you.";

  // Allow a platform before the username, as in “TikTok @yourbusiness”.
  const username = input
    .replace(/^[\p{L}\p{N} .-]+(?::\s*| (?=@))/u, "")
    .replace(/^@/, "");
  if (
    !/[\p{L}\p{N}]/u.test(username) ||
    !/^[\p{L}\p{M}\p{N}._-]+$/u.test(username) ||
    /^(?:n\.?a\.?|none|null|nope|no|tbd|unknown|notprovided)$/i.test(username)
  ) {
    return "Enter a username where we can message you, like @yourbusiness or TikTok @yourbusiness.";
  }
  return "";
}
