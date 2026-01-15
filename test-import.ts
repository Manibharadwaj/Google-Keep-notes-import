import { googleKeepImportService } from './src/services/googleKeepImport.service';

async function testImport() {
  console.log('Testing Google Keep import...');
  
  try {
    // Test with our sample export file
    const result = await googleKeepImportService.importFromZip(
      './test-data/google_keep_export.zip',
      1 // Test user ID
    );
    
    console.log('Import result:', result);
  } catch (error) {
    console.error('Test failed:', error);
  }
}

testImport();