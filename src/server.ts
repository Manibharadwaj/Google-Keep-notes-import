import Koa from 'koa';
import Router from 'koa-router';
import koaBody from 'koa-body';
import { importRoutes } from './routes/import.routes';

const app = new Koa();
const router = new Router();

// Body parser middleware
app.use(koaBody({
  multipart: true,
  formidable: {
    maxFileSize: 200 * 1024 * 1024, // 200MB
  },
}));

// Routes
router.use('/api/import', importRoutes.routes());

app.use(router.routes());
app.use(router.allowedMethods());

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});