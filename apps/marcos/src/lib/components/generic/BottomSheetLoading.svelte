<script lang="ts">
	import { IconSize } from '@/components/generic/icon/icon.enum';
	import Spinner from '@/components/generic/icon/Spinner.svelte';
</script>

<div class="py-6">
	<div class="flex w-full flex-col items-center justify-center gap-2">
		<Spinner size={IconSize.XXXL} />
		<span class="text-md text-gray-600">Aplicando cambios...</span>
	</div>
</div>
