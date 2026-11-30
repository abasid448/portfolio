<script setup lang="ts">
const { dotRef, ringRef } = useCustomCursor()
</script>

<template>
  <div ref="dot" class="cursor-dot" style="opacity: 0" />
  <div ref="ring" class="cursor-ring" style="opacity: 0" />
</template>
