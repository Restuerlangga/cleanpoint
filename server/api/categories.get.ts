export default defineEventHandler(() => q('SELECT id,name,description FROM waste_categories WHERE active ORDER BY id'))
