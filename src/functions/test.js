const { app } = require('@azure/functions');

app.http('test', {
    methods: ['GET', 'POST'],
    authLevel: 'anonymous',
    handler: async (request, context) => {
        context.log(`HTTP trigger function processed request for url "${request.url}"`);

        return {
            status: 200,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message: 'Hello from Azure Functions!',
                timestamp: new Date().toISOString(),
                method: request.method,
                url: request.url
            }, null, 2)
        };
    }
});