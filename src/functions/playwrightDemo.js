const { app } = require('@azure/functions');
const { chromium } = require('playwright');

app.http('playwrightDemo', {
    methods: ['GET', 'POST'],
    authLevel: 'anonymous',
    handler: async (request, context) => {
        context.log(`HTTP trigger function processed request for url "${request.url}"`);

        try {
            // Get target URL from query parameters or request body
            const targetUrl = request.query.get('url') || 'https://example.com';
            const action = request.query.get('action') || 'screenshot';

            context.log(`Performing action: ${action} on URL: ${targetUrl}`);

            // Launch browser in headless mode
            const browser = await chromium.launch({
                headless: true,
                args: [
                    '--no-sandbox',
                    '--disable-setuid-sandbox',
                    '--disable-dev-shm-usage',
                    '--disable-gpu'
                ]
            });

            const page = await browser.newPage();
            
            // Set viewport size
            await page.setViewportSize({ width: 1280, height: 720 });
            
            // Navigate to the target URL
            await page.goto(targetUrl, { waitUntil: 'networkidle' });
            
            let result;
            
            switch (action) {
                case 'screenshot':
                    const screenshot = await page.screenshot({ 
                        type: 'png',
                        fullPage: true
                    });
                    result = {
                        action: 'screenshot',
                        url: targetUrl,
                        screenshot: screenshot.toString('base64'),
                        timestamp: new Date().toISOString()
                    };
                    break;
                    
                case 'title':
                    const title = await page.title();
                    result = {
                        action: 'title',
                        url: targetUrl,
                        title: title,
                        timestamp: new Date().toISOString()
                    };
                    break;
                    
                case 'content':
                    const content = await page.textContent('body');
                    result = {
                        action: 'content',
                        url: targetUrl,
                        content: content.substring(0, 1000) + '...', // Truncate for response size
                        timestamp: new Date().toISOString()
                    };
                    break;
                    
                case 'pdf':
                    const pdf = await page.pdf({ 
                        format: 'A4',
                        printBackground: true
                    });
                    result = {
                        action: 'pdf',
                        url: targetUrl,
                        pdf: pdf.toString('base64'),
                        timestamp: new Date().toISOString()
                    };
                    break;
                    
                default:
                    result = {
                        error: `Unknown action: ${action}`,
                        availableActions: ['screenshot', 'title', 'content', 'pdf']
                    };
            }
            
            await browser.close();
            
            return {
                status: 200,
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(result, null, 2)
            };
            
        } catch (error) {
            context.error('Error in Playwright automation:', error);
            
            return {
                status: 500,
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    error: 'Internal server error',
                    message: error.message,
                    timestamp: new Date().toISOString()
                }, null, 2)
            };
        }
    }
});