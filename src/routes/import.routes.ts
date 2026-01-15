import Router from 'koa-router';
import { importGoogleKeep } from '../controllers/googleKeepImport.controller';

const importRoutes = new Router();

// Import Google Keep notes endpoint
importRoutes.post('/google-keep', importGoogleKeep);

export { importRoutes };