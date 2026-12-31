/** Calendar year in Korea, whatever the visitor's time zone. */
export function koreaYear(now = Date.now()) {
  return new Date(now + 9 * 60 * 60 * 1000).getUTCFullYear();
}
