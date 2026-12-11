import { createApi } from './app.js';
const port = Number(process.env.PORT || 4000);
const host = process.env.HOST || '127.0.0.1';
const server = createApi({ file: process.env.DATA_FILE });
server.listen(port, host, () => console.log(`API praktikum lokal: http://${host}:${port}/api/v1`));
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => server.close());
