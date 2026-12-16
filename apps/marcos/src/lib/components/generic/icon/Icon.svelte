<script lang="ts">
	import {
		CircleX,
		ClipboardList,
		Minus,
		Package,
		Plus,
		Search,
		Truck,
		QrCode,
		FilePenLine,
		User,
		CircleCheck,
		Clock,
		MapPin,
		Link,
		Eye,
		RefreshCw,
		Trash2,
		ShoppingCart,
		MailCheck,
		ArrowDown,
		ArrowDownUp,
		ListTodo,
		Printer,
		CopyX,
		Video,
		Download,
		CloudUpload,
		Ruler,
		CircleHelp,
		FilePlus,
		House,
		Cog,
		LogOut,
		Grid2x2,
		FileSpreadsheet,
		BadgeEuro,
		Copy,
		Camera,
		UserPlus,
		TriangleAlert,
		ChevronLeft,
		ChevronRight,
		Ellipsis,
		Phone,
		BadgePlus,
		SearchX,
		Percent,
		Tag,
		TicketPercent,
		ChevronsUpDown,
		UserPen,
		FileText,
		CalendarCheck,
		CloudCog,
		LoaderCircle,
		BookAlert,
		BookCheck,
		Lock,
		MessageCircle,
		ToolCase,
		Wrench,
		CloudAlert,
		WifiOff
	} from 'lucide-svelte';
	import { IconSize, IconType } from '@/components/generic/icon/icon.enum';
	import { siWhatsapp } from 'simple-icons';
	import type { ComponentType } from 'svelte';

	interface Props {
		type: IconType;
		size?: IconSize;
	}

	let { type, size = IconSize.DEFAULT }: Props = $props();

	type IconMapType = {
		[key in IconType]?: ComponentType;
	};

	// Map icon types to their components
	const iconMap: IconMapType = {
		[IconType.CLOSE]: CopyX,
		[IconType.SEARCH]: Search,
		[IconType.PLUS]: Plus,
		[IconType.MINUS]: Minus,
		[IconType.ORDER_DEFAULT]: Package,
		[IconType.ORDER_PENDING]: RefreshCw,
		[IconType.ORDER_FINISHED]: CircleCheck,
		[IconType.DONE]: CircleCheck,
		[IconType.ORDER_PICKED_UP]: Truck,
		[IconType.TRUCK]: Truck,
		[IconType.ORDER_QUOTE]: ClipboardList,
		[IconType.QR]: QrCode,
		[IconType.SENT]: MailCheck,
		[IconType.EDIT]: FilePenLine,
		[IconType.USER]: User,
		[IconType.COINS]: BadgeEuro,
		[IconType.LOCATION]: MapPin,
		[IconType.CLOCK]: Clock,
		[IconType.LINK]: Link,
		[IconType.EYE]: Eye,
		[IconType.TRASH]: Trash2,
		[IconType.CART]: ShoppingCart,
		[IconType.DOWN]: ArrowDown,
		[IconType.SORT]: ArrowDownUp,
		[IconType.LIST]: ListTodo,
		[IconType.PRINTER]: Printer,
		[IconType.NOT_DONE]: CircleX,
		[IconType.VIDEO]: Video,
		[IconType.DOWNLOAD]: Download,
		[IconType.UPLOAD]: CloudUpload,
		[IconType.RULER]: Ruler,
		[IconType.QUESTION]: CircleHelp,
		[IconType.FORM]: FilePlus,
		[IconType.HOME]: House,
		[IconType.SETTINGS]: Cog,
		[IconType.LOGOUT]: LogOut,
		[IconType.MOLD]: Grid2x2,
		[IconType.EXCEL]: FileSpreadsheet,
		[IconType.COPY]: Copy,
		[IconType.CAMERA]: Camera,
		[IconType.USER_PLUS]: UserPlus,
		[IconType.ALERT]: TriangleAlert,
		[IconType.LEFT]: ChevronLeft,
		[IconType.RIGHT]: ChevronRight,
		[IconType.LOADING]: Ellipsis,
		[IconType.PHONE]: Phone,
		[IconType.ADD]: BadgePlus,
		[IconType.NOT_FOUND]: SearchX,
		[IconType.DISCOUNT]: Percent,
		[IconType.TICKET]: Tag,
		[IconType.TICKET_DISCOUNT]: TicketPercent,
		[IconType.COLLAPSE]: ChevronsUpDown,
		[IconType.WORKER]: UserPen,
		[IconType.DOCUMENT]: FileText,
		[IconType.DAY]: CalendarCheck,
		[IconType.CHANGELOG]: CloudCog,
		[IconType.INVOICED]: BookCheck,
		[IconType.NOT_INVOICED]: BookAlert,
		[IconType.SECURITY]: Lock,
		[IconType.MESSAGE]: MessageCircle,
		[IconType.NEW_BOX]: ToolCase,
		[IconType.TOOL]: Wrench,
		[IconType.ERROR]: CloudAlert,
		[IconType.OFFLINE]: WifiOff
	};

	// Reactive declarations using Svelte 5 runes
	const isWhatsApp = $derived(type === IconType.WHATSAPP);
	const isLogo = $derived(type === IconType.LOGO);
	const IconComponent = $derived(iconMap[type]);

	// Helper function for logo size classes
	function getLogoSizeClass(iconSize: IconSize): string {
		switch (iconSize) {
			case IconSize.SMALL:
				return 'h-4 w-4';
			case IconSize.DEFAULT:
				return 'h-6 w-6';
			case IconSize.BIG:
				return 'h-7 w-7';
			case IconSize.XL:
				return 'h-8 w-8';
			case IconSize.XXXL:
				return 'h-16 w-16';
			default:
				return 'h-6 w-6';
		}
	}
</script>

{#if isWhatsApp}
	<svg
		role="img"
		viewBox="0 0 24 24"
		width={size}
		height={size}
		xmlns="http://www.w3.org/2000/svg"
		fill="currentColor"
	>
		<title>{siWhatsapp.title}</title>
		<path d={siWhatsapp.path} />
	</svg>
{:else if type === IconType.LOADING_BALL}
	<LoaderCircle {size} class="motion-safe:animate-spin" aria-hidden="true" />
{:else if isLogo}
	<svg
		role="img"
		viewBox="0 0 64 64"
		class={getLogoSizeClass(size)}
		fill="none"
		stroke="#1d1d1b"
		stroke-width="3.8"
	>
		<title>Marcs i Moldures Son Sardina</title>
		<path
			transform="rotate(6.6 32.3 32.3)"
			d="M6.7 49.5V17.5A10.8 10.8 0 0 1 17.5 6.7H49.8 M57.9 15.3V47.1A10.8 10.8 0 0 1 47.1 57.9H15"
		/>
	</svg>
{:else if IconComponent}
	{#key type}
		<IconComponent {size} />
	{/key}
{/if}
