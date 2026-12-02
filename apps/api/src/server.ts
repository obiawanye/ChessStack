import dotenv from 'dotenv';
import path from 'node:path';

dotenv.config({
  path: path.resolve(__dirname, '../.env'),
});

const appModule: typeof import('./app') = require('./app');
const port = Number(process.env.PORT) || 4000;

appModule.default.listen(port, () => {
  console.log(`ChessStack API running on port ${port}`);
});
