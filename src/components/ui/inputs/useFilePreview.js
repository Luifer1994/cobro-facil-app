import { computed, onBeforeUnmount, ref, watch } from 'vue';

/** Vista previa de la foto elegida (AppPhotoUpload), o `props.previewUrl` si aún no se ha elegido otra. */
export function useFilePreview(model, props) {
    const objectUrl = ref(null);
    const release = () => objectUrl.value && URL.revokeObjectURL(objectUrl.value);

    watch(model, (file) => {
        release();
        objectUrl.value = file instanceof Blob ? URL.createObjectURL(file) : null;
    }, { immediate: true });
    onBeforeUnmount(release);

    return {
        preview: computed(() => objectUrl.value ?? props.previewUrl),
        choose: (event) => { model.value = event.target.files?.[0] ?? null; },
    };
}
