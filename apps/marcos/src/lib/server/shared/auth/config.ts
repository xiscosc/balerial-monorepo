import { error, redirect, type Handle } from '@sveltejs/kit';
import { AuthService } from '@/server/service/auth.service';

const CONFIG_ROUTE = '/(app)/(main)/config';

const isConfigRoute = (routeId: string | null): boolean =>
	routeId === CONFIG_ROUTE || (routeId?.startsWith(`${CONFIG_ROUTE}/`) ?? false);

export const configAuthHandle: Handle = async ({ event, resolve }) => {
	if (isConfigRoute(event.route.id) && !AuthService.isAdmin(event.locals.user)) {
		if (event.request.method === 'GET') {
			redirect(302, '/');
		}
		error(403, 'Forbidden');
	}

	return resolve(event);
};
