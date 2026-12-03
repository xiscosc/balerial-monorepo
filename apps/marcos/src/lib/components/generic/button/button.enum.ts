export enum ButtonVariant {
	WHATSAPP = 'border border-gray-200 bg-white text-gray-900 shadow-xs hover:bg-gray-50 active:bg-gray-100 [&_svg]:text-green-500',
	DISABLED = 'border border-gray-200 bg-gray-50 text-gray-400 [&_svg]:text-gray-300',
	ORDER_FINISHED = 'border border-gray-200 bg-white text-gray-900 shadow-xs hover:bg-gray-50 active:bg-gray-100 [&_svg]:text-amber-600',
	ORDER_FINISHED_VARIANT = 'bg-amber-100 text-amber-700 hover:bg-amber-200 focus:bg-amber-200',
	DELETE = 'bg-red-700 hover:bg-red-800',
	DELETE_VARIANT = 'bg-red-100 text-red-700 hover:bg-red-200 focus:bg-red-200',
	SOFT_DELETE = 'border border-gray-200 bg-white text-gray-900 shadow-xs hover:bg-gray-50 active:bg-gray-100 [&_svg]:text-gray-500',
	ORDER_PENDING = 'border border-gray-200 bg-white text-gray-900 shadow-xs hover:bg-gray-50 active:bg-gray-100 [&_svg]:text-blue-600',
	ORDER_PENDING_VARIANT = 'bg-blue-100 text-blue-700 hover:bg-blue-200 focus:bg-blue-200 ',
	ORDER_QUOTE = 'border border-gray-200 bg-white text-gray-900 shadow-xs hover:bg-gray-50 active:bg-gray-100 [&_svg]:text-purple-600',
	ORDER_QUOTE_VARIANT = 'bg-purple-100 text-purple-700 hover:bg-purple-200 focus:bg-purple-200',
	ORDER_GENERIC = 'border border-gray-200 bg-white text-gray-900 shadow-xs hover:bg-gray-50 active:bg-gray-100 [&_svg]:text-amber-500',
	ORDER_GENERIC_VARIANT = 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200 focus:bg-yellow-200',
	ORDER_PICKED_UP = 'border border-gray-200 bg-white text-gray-900 shadow-xs hover:bg-gray-50 active:bg-gray-100 [&_svg]:text-green-600',
	ORDER_PICKED_UP_VARIANT = 'bg-green-100 text-green-700 hover:bg-green-200 focus:bg-green-200',
	CUSTOMER = ORDER_PENDING,
	CUSTOMER_VARIANT = 'bg-blue-100 text-blue-700 hover:bg-blue-200 focus:bg-blue-200',
	NEUTRAL = 'border border-gray-200 bg-white text-gray-900 shadow-xs hover:bg-gray-50 active:bg-gray-100 [&_svg]:text-gray-700',
	NEUTRAL_VARIANT = 'bg-gray-100 text-gray-700 hover:bg-gray-200 focus:bg-gray-12000',
	FORM = 'bg-emerald-600 hover:bg-emerald-800 focus:bg-emerald-500'
}

export enum ButtonTextVariant {
	WHITE = 'text-white',
	GRAY = 'text-gray-800',
	NO_COLOR = 'font-semibold'
}

export enum ButtonSize {
	DEFAULT = 'rounded-xl px-4 py-2 text-center ',
	SMALL = 'rounded-lg px-2 py-1 text-center focus:outline-hidden',
	HOME = 'w-full rounded-xl px-6 py-4 text-left text-lg font-semibold '
}
