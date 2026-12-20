// A template opened from Finder has no React bundle or shop.html beside it.
// Use the complete local build, keeping the requested section and filters.
if (location.protocol === 'file:') {
  const preview = new URL(location.href)
  preview.pathname = preview.pathname.replace(/\/src\/static\/([^/]+\.html)$/, '/docs/$1')
  if (preview.href !== location.href) location.replace(preview.href)
}
