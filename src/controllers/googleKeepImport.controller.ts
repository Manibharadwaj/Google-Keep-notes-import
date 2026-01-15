import { Context } from 'koa';
import { googleKeepImportService } from '../services/googleKeepImport.service';

interface ImportResponse {
  success: boolean;
  message: string;
  importedCount?: number;
  errors?: string[];
}

export const importGoogleKeep = async (ctx: Context) => {
  try {
    // Debug: log what we receive
    console.log('Request files:', ctx.request.files);
    console.log('Request body:', ctx.request.body);
    
    // Validate file upload - check if files exist and if there's at least one file
    if (!ctx.request.files) {
      ctx.status = 400;
      ctx.body = {
        success: false,
        message: 'No files were uploaded'
      } as ImportResponse;
      return;
    }
    
    // Get the file - it might be under different field names
    let file = ctx.request.files.file as any;
    
    // If file is an array, get the first one
    if (Array.isArray(file)) {
      file = file[0];
    }
    
    // If no file under 'file' key, try to find any file
    if (!file) {
      const fileKeys = Object.keys(ctx.request.files);
      if (fileKeys.length > 0) {
        file = ctx.request.files[fileKeys[0]] as any;
      }
    }
    
    // Handle different file object structures from koa-body
    if (file && typeof file === 'object') {
      // For PersistentFile objects from formidable, the name is in originalFilename
      if (file.originalFilename) {
        file.name = file.originalFilename;
      } else if (file.originalfilename) {  // lowercase variant
        file.name = file.originalfilename;
      }
      
      // For the path, use filepath if available
      if (file.filepath && !file.path) {
        file.path = file.filepath;
      }
    }
    
    // Validate file exists
    if (!file) {
      ctx.status = 400;
      ctx.body = {
        success: false,
        message: 'No file uploaded'
      } as ImportResponse;
      return;
    }
    
    // Validate file type
    if (!file.name && !file.path) {
      ctx.status = 400;
      ctx.body = {
        success: false,
        message: 'Uploaded file has no name or path'
      } as ImportResponse;
      return;
    }
    
    // Use path as fallback for name if name is missing
    const fileName = (file.name || file.path || '').toLowerCase();
    const fileType = file.type || '';
    
    // Check file extension (case insensitive) and handle filenames with spaces
    const isZipFile = fileName.endsWith('.zip') || fileType === 'application/zip';
    
    if (!isZipFile) {
      ctx.status = 400;
      ctx.body = {
        success: false,
        message: 'File must be a ZIP archive'
      } as ImportResponse;
      return;
    }

    // Get current user (assuming from auth middleware)
    const userId = (ctx.state as any).user?.id || 1; // Default to 1 for testing
    
    // Process the import
    const result = await googleKeepImportService.importFromZip(file.path, userId);
    
    ctx.status = 200;
    ctx.body = result;

  } catch (error: any) {
    console.error('Import error:', error);
    ctx.status = 500;
    ctx.body = {
      success: false,
      message: 'Internal server error',
      errors: [error.message]
    } as ImportResponse;
  }
};