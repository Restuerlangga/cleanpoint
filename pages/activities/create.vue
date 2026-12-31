<template><div class="page max-w-2xl"><h1 class="mb-6 text-3xl">Buat kegiatan bersih</h1><ActivityForm @saved="navigateTo(`/activities/${$event}`)" /></div></template>
<script setup lang="ts">
definePageMeta({ auth: true })
</script>
