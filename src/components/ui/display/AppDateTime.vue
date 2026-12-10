<script setup>
import { computed } from 'vue';
import { dayLabel, longDate, relative, shortDate, time } from '@/lib/format';

// Fecha/hora con un solo formato por variante. format: time | date | long | day | relative | datetime
const props = defineProps({
    value: { type: [String, Date], required: true },
    format: { type: String, default: 'datetime' },
});
const formats = {
    time: (v) => time(v),
    date: (v) => shortDate(v),
    long: (v) => longDate(v),
    day: (v) => dayLabel(v),
    relative: (v) => relative(v),
    datetime: (v) => `${dayLabel(v)}, ${time(v)}`,
};
const iso = computed(() => new Date(props.value).toISOString());
const text = computed(() => formats[props.format](iso.value));
</script>

<template>
    <time :datetime="iso" class="tabular-nums">{{ text }}</time>
</template>
