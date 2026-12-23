<script setup>
defineProps({ open: Boolean })
const emit = defineEmits(['update:open', 'confirm', 'cancel'])
const cancel = () => { emit('update:open', false); emit('cancel') }
</script>
<template><a-modal :open="open" @ok="emit('confirm')" @cancel="cancel"><template #title><slot name="title" /></template><slot /></a-modal></template>
