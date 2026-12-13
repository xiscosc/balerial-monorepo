import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROUTES_DIR = fileURLToPath(new URL('../src/routes', import.meta.url));
const API_ROUTES_DIR = path.join(ROUTES_DIR, '(app)', 'api');
const POLICIES_FILE = fileURLToPath(
	new URL('../src/lib/server/shared/auth/api.ts', import.meta.url)
);
const API_ROUTE_PREFIX = '/(app)/api/';
const HTTP_METHODS = new Set([
	'GET',
	'POST',
	'PUT',
	'PATCH',
	'DELETE',
	'OPTIONS',
	'HEAD',
	'fallback'
]);
const EXPORTED_METHOD = /export\s+(?:const|let|async\s+function|function)\s+([A-Za-z]+)\b/g;

const toRouteId = (filename) => {
	const relative = path.relative(ROUTES_DIR, path.dirname(filename)).split(path.sep).join('/');
	return `/${relative}`;
};

const parsePolicies = (source) => {
	const table = source.slice(source.indexOf('API_POLICIES'));
	const body = table.slice(table.indexOf('{'), table.indexOf('};'));
	const policies = new Map();
	for (const [, routeId, methods] of body.matchAll(/'([^']+)':\s*\{([^}]*)\}/g)) {
		policies.set(routeId, new Set([...methods.matchAll(/\b([A-Za-z]+)\s*:/g)].map(([, m]) => m)));
	}
	return policies;
};

const endpointsOnDisk = () =>
	readdirSync(API_ROUTES_DIR, { recursive: true })
		.filter((file) => path.basename(file) === '+server.ts')
		.map((file) => path.join(API_ROUTES_DIR, file))
		.map((file) => ({
			routeId: toRouteId(file),
			methods: [...readFileSync(file, 'utf8').matchAll(EXPORTED_METHOD)]
				.map(([, name]) => name)
				.filter((name) => HTTP_METHODS.has(name))
		}));

const exportedNames = (node) => {
	if (node.declaration?.type === 'VariableDeclaration') {
		return node.declaration.declarations.map((d) => ({ name: d.id.name, node: d.id }));
	}
	if (node.declaration?.type === 'FunctionDeclaration') {
		return [{ name: node.declaration.id.name, node: node.declaration.id }];
	}
	return node.specifiers.map((s) => ({ name: s.exported.name, node: s.exported }));
};

const checkEndpoint = (context, routeId) => {
	const allowedMethods =
		parsePolicies(readFileSync(POLICIES_FILE, 'utf8')).get(routeId) ?? new Set();

	return {
		ExportNamedDeclaration(node) {
			for (const { name, node: reported } of exportedNames(node)) {
				if (HTTP_METHODS.has(name) && !allowedMethods.has(name)) {
					context.report({
						node: reported,
						messageId: 'missingPolicy',
						data: { method: name, routeId }
					});
				}
			}
		}
	};
};

const checkPolicyTable = (context) => ({
	VariableDeclarator(node) {
		if (node.id.type !== 'Identifier' || node.id.name !== 'API_POLICIES') {
			return;
		}

		const policies = parsePolicies(context.sourceCode.text);
		for (const { routeId, methods } of endpointsOnDisk()) {
			for (const method of methods) {
				if (!policies.get(routeId)?.has(method)) {
					context.report({
						node: node.id,
						messageId: 'missingPolicy',
						data: { method, routeId }
					});
				}
			}
		}
	}
});

export default {
	meta: {
		type: 'problem',
		docs: {
			description: 'Ensure every /api endpoint method has an entry in API_POLICIES.'
		},
		schema: [],
		messages: {
			missingPolicy:
				"'{{ method }} {{ routeId }}' has no entry in API_POLICIES (src/lib/server/shared/auth/api.ts)."
		}
	},

	create(context) {
		const filename = context.physicalFilename ?? context.filename;
		if (path.resolve(filename) === POLICIES_FILE) {
			return checkPolicyTable(context);
		}

		const routeId = toRouteId(filename);
		if (!routeId.startsWith(API_ROUTE_PREFIX)) {
			return {};
		}

		return checkEndpoint(context, routeId);
	}
};
