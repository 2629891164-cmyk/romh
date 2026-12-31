// Resolve SVG paint servers in the frame document when OJO sets a separate asset base.
export function svgPaint(id) {
  const page = new URL(window.location.href);
  page.hash = id;
  return 'url("' + page.href + '")';
}
