import { parseKeepNotes } from './src/utils/keepParser.util';
import { unzipFile } from './src/utils/unzip.util';

async function testParsing() {
  console.log('Testing parsing functionality...');
  
  try {
    // First, test unzipping
    console.log('Unzipping test file...');
    const extractedPath = await unzipFile('./test-data/google_keep_export.zip');
    console.log('Extracted to:', extractedPath);
    
    // Then, test parsing
    console.log('Parsing Keep notes...');
    const notes = await parseKeepNotes(extractedPath);
    console.log('Parsed notes:', notes);
    
    console.log('Test completed successfully!');
  } catch (error) {
    console.error('Test failed:', error);
  }
}

testParsing();