import dotenv from 'dotenv';
import { app } from './app';
import { startSessionCompletionScheduler } from './lib/sessionLifecycle';

dotenv.config();

const port = Number(process.env.PORT) || 4000;

app.listen(port, () => {
  console.log(`Backend API listening on http://localhost:${port}`);
  startSessionCompletionScheduler(60_000);
});
