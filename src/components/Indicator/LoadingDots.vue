<script setup lang="ts">
import s from "./LoadingDots.module.css"
</script>

<template>
  <div :class="s.LoadingDots">
    <div :class="s.Dot" />
    <div :class="s.Dot" />
    <div :class="s.Dot" />
  </div>
</template>
