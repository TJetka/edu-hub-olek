import { fileURLToPath } from 'node:url';
import { createStaticServer } from '../src/activities/reading/scripts/serve.mjs';

const directory = fileURLToPath(new URL('../docs/', import.meta.url));
const basePath = '/edu-hub-olek';
const port = Number(process.env.PORT ?? 8000);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT');
const server = createStaticServer(directory, { basePath, mount: true });
server.listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}${basePath}/`));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close());
