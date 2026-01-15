import * as yauzl from 'yauzl';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

/**
 * Unzips a file to a temporary directory
 * @param zipFilePath Path to the ZIP file
 * @returns Path to the extracted directory
 */
export const unzipFile = (zipFilePath: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    // Create a temporary directory for extraction
    const extractedDir = path.join(os.tmpdir(), `google-keep-extract-${Date.now()}`);
    
    // Create the directory
    if (!fs.existsSync(extractedDir)) {
      fs.mkdirSync(extractedDir, { recursive: true });
    }
    
    yauzl.open(zipFilePath, { lazyEntries: true }, (err, zipfile) => {
      if (err) {
        reject(err);
        return;
      }
      
      if (!zipfile) {
        reject(new Error('Zip file is null'));
        return;
      }
      
      zipfile.readEntry();
      
      zipfile.on('entry', (entry) => {
        if (/\/$/.test(entry.fileName)) {
          // Directory entry
          const dirPath = path.join(extractedDir, entry.fileName);
          if (!fs.existsSync(dirPath)) {
            fs.mkdirSync(dirPath, { recursive: true });
          }
          zipfile.readEntry();
        } else {
          // File entry
          zipfile.openReadStream(entry, (err, readStream) => {
            if (err || !readStream) {
              reject(err || new Error('Read stream is null'));
              return;
            }
            
            const filePath = path.join(extractedDir, entry.fileName);
            const dirPath = path.dirname(filePath);
            
            // Ensure directory exists
            if (!fs.existsSync(dirPath)) {
              fs.mkdirSync(dirPath, { recursive: true });
            }
            
            const writeStream = fs.createWriteStream(filePath);
            readStream.pipe(writeStream);
            
            writeStream.on('close', () => {
              zipfile.readEntry();
            });
            
            writeStream.on('error', (err) => {
              reject(err);
            });
          });
        }
      });
      
      zipfile.on('end', () => {
        resolve(extractedDir);
      });
      
      zipfile.on('error', (err) => {
        reject(err);
      });
    });
  });
};