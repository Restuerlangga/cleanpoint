export default defineEventHandler(() => q('SELECT c.*,(SELECT count(*)::int FROM waste_reports r WHERE r.category_id=c.id) AS used FROM waste_categories c ORDER BY c.id'))
