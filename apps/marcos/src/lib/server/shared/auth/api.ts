import { json, type Handle } from '@sveltejs/kit';
import type { RouteId } from '$app/types';
import type { AppUser } from '@marcsimolduressonsardina/contracts/type';
import { AuthService } from '@/server/service/auth.service';

type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE';
type Check = (user: AppUser) => boolean;
type RoutePolicy = Partial<Record<Method, Check[]>>;

const isMainStore: Check = (user) => AuthService.isMainStore(user);
const isAdmin: Check = (user) => AuthService.isAdmin(user);

const LOGGED_IN: Check[] = [];
const MAIN_STORE: Check[] = [isMainStore];
const MAIN_STORE_ADMIN: Check[] = [isMainStore, isAdmin];

const API_ROUTE_PREFIX = '/(app)/api/';

const API_POLICIES: Partial<Record<RouteId, RoutePolicy>> = {
	'/(app)/api/customers/list': { POST: MAIN_STORE_ADMIN },
	'/(app)/api/customers/search': { POST: MAIN_STORE },
	'/(app)/api/order-sets': { POST: MAIN_STORE },
	'/(app)/api/orders': { PATCH: MAIN_STORE },
	'/(app)/api/orders/list': { POST: MAIN_STORE_ADMIN },
	'/(app)/api/orders/search': { POST: MAIN_STORE },
	'/(app)/api/orders/[id]/link': { POST: MAIN_STORE },
	'/(app)/api/orders/[id]/files': { POST: MAIN_STORE },
	'/(app)/api/orders/[id]/files/[fileId]': { GET: MAIN_STORE, DELETE: MAIN_STORE },
	'/(app)/api/prices': { POST: LOGGED_IN },
	'/(app)/api/prices/molds/upload': { GET: MAIN_STORE_ADMIN, POST: MAIN_STORE_ADMIN }
};

export const isApiRoute = (routeId: string | null): boolean =>
	routeId?.startsWith(API_ROUTE_PREFIX) ?? false;

const checksFor = (routeId: RouteId, method: string): Check[] | undefined =>
	API_POLICIES[routeId]?.[method as Method];

export const apiAuthHandle: Handle = async ({ event, resolve }) => {
	const routeId = event.route.id;
	if (!routeId || !isApiRoute(routeId)) {
		return resolve(event);
	}

	const user = event.locals.user;
	if (!user) {
		return json({ error: 'Unauthorized' }, { status: 401 });
	}

	const checks = checksFor(routeId, event.request.method);
	if (!checks?.every((check) => check(user))) {
		return json({ error: 'Forbidden' }, { status: 403 });
	}

	return resolve(event);
};
