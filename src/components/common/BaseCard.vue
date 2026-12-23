<template><a-card><template v-if="$slots.header" #title><slot name="header" /></template><slot /><div v-if="$slots.footer" style="margin-top:16px"><slot name="footer" /></div></a-card></template>
