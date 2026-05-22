// @ts-check
import fs from 'node:fs';
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

const httpsKey = './localhost+2-key.pem';
const httpsCert = './localhost+2.pem';
const httpsAvailable = fs.existsSync(httpsKey) && fs.existsSync(httpsCert);

// https://astro.build/config
export default defineConfig({
	output: 'server',
	adapter: node({ mode: 'standalone' }),
	vite: {
		server: httpsAvailable
			? {
				https: {
					key: fs.readFileSync(httpsKey),
					cert: fs.readFileSync(httpsCert),
				},
			}
			: undefined,
	},
});
