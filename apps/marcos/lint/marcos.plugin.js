import enforceBreakpointstateDestroy from './enforce-breakpointstate-destroy.js';
import enforceApiRoutePolicy from './enforce-api-route-policy.js';

export default {
	meta: { name: 'marcos' },
	rules: {
		'enforce-breakpointstate-destroy': enforceBreakpointstateDestroy,
		'enforce-api-route-policy': enforceApiRoutePolicy
	}
};
