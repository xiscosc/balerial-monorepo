import { type Handle } from '@sveltejs/kit';
import { AuthService } from '@/server/service/auth.service';

const API_ROUTE_PREFIX = '/(app)/api/';
const PRICES_ROUTE = '/(app)/api/prices';

export const isApiRoute = (routeId: string | null): boolean =>
	routeId?.startsWith(API_ROUTE_PREFIX) ?? false;

export const apiAuthHandle: Handle = async ({ event, resolve }) => {
	if (isApiRoute(event.route.id)) {
		if (!event.locals.user) {
			return new Response(JSON.stringify({ error: 'Unauthorized' }), {
				status: 401,
				headers: {
					'Content-Type': 'application/json'
				}
			});
		}

		if (
			!AuthService.isMainStore(event.locals.user) &&
			!(event.route.id === PRICES_ROUTE && event.request.method === 'POST')
		) {
			return new Response(JSON.stringify({ error: 'Unauthorized for this API endpoint' }), {
				status: 403,
				headers: {
					'Content-Type': 'application/json'
				}
			});
		}
	}

	return await resolve(event);
};
