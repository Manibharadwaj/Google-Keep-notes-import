import { googleKeepImportService } from './src/services/googleKeepImport.service';

// Test with a real Google Keep export
// Usage: ts-node test-real-export.ts <path-to-zip-file>
const args = process.argv.slice(2);
if (args.length < 1) {
  console.log('Usage: ts-node test-real-export.ts <path-to-google-takeout-zip>');
  console.log('Example: ts-node test-real-export.ts ./my-google-takeout.zip');
  process.exit(1);
}

const zipFilePath = args[0];
console.log(`Testing import with real Google Keep export: ${zipFilePath}`);

async function testRealExport() {
  try {
    console.log('Starting import process...');
    
    // Test with user ID 1 (would be replaced with actual authenticated user in real API)
    const result = await googleKeepImportService.importFromZip(zipFilePath, 1);
    
    console.log('\n=== IMPORT RESULTS ===');
    console.log(`Success: ${result.success}`);
    console.log(`Message: ${result.message}`);
    console.log(`Imported Count: ${result.importedCount}`);
    if (result.errors && result.errors.length > 0) {
      console.log(`Errors: ${result.errors.length}`);
      result.errors.forEach((error, index) => {
        console.log(`  ${index + 1}. ${error}`);
      });
    }
    console.log('=====================');
  } catch (error: any) {
    console.error('Test failed with error:', error.message);
    console.error(error.stack);
  }
}

testRealExport();
