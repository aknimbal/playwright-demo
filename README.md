# Playwright Azure Function

This Azure Function demonstrates web automation capabilities using Playwright in a containerized environment.

## Features

- **Screenshot**: Capture full-page screenshots of websites
- **Title Extraction**: Get the title of web pages
- **Content Extraction**: Extract text content from web pages
- **PDF Generation**: Generate PDFs from web pages

## API Endpoints

### POST/GET `/api/playwrightDemo`

Perform Playwright automation on a target website.

**Query Parameters:**
- `url` (optional): Target website URL (default: https://example.com)
- `action` (optional): Action to perform - `screenshot`, `title`, `content`, or `pdf` (default: screenshot)

**Examples:**

```bash
# Take a screenshot
curl "http://localhost:8080/api/playwrightDemo?url=https://github.com&action=screenshot"

# Get page title
curl "http://localhost:8080/api/playwrightDemo?url=https://github.com&action=title"

# Extract page content
curl "http://localhost:8080/api/playwrightDemo?url=https://github.com&action=content"

# Generate PDF
curl "http://localhost:8080/api/playwrightDemo?url=https://github.com&action=pdf"

# Test endpoint
curl "http://localhost:8080/api/test"
```

## Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Install Playwright browsers:**
   ```bash
   npx playwright install chromium
   ```

3. **Start the function locally:**
   ```bash
   func start
   ```
   The function will be available at `http://localhost:7071`

4. **Test the endpoint:**
   ```bash
   curl "http://localhost:7071/api/playwrightDemo?url=https://example.com&action=screenshot"
   ```

## Docker Development (Recommended)

The recommended way to run this function is using Docker, which provides a consistent environment with all dependencies pre-installed.

1. **Build the Docker image:**
   ```bash
   docker build -t playwright-azure-function .
   ```

2. **Run the container:**
   ```bash
   docker run -d -p 8080:80 --name playwright-function playwright-azure-function
   ```

3. **Test the containerized function:**
   ```bash
   # Test simple endpoint
   curl "http://localhost:8080/api/test"
   
   # Test Playwright functionality
   curl "http://localhost:8080/api/playwrightDemo?url=https://example.com&action=title"
   ```

4. **Stop and clean up:**
   ```bash
   docker stop playwright-function
   docker rm playwright-function
   ```

## Azure Deployment

### Container Deployment to Azure

1. **Push to Azure Container Registry:**
   ```bash
   # Tag the image
   docker tag playwright-azure-function <your-acr>.azurecr.io/playwright-function:latest
   
   # Push to ACR
   docker push <your-acr>.azurecr.io/playwright-function:latest
   ```

2. **Create Function App with container:**
   ```bash
   az functionapp create \
     --resource-group <resource-group> \
     --name <function-app-name> \
     --storage-account <storage-account> \
     --deployment-container-image-name <your-acr>.azurecr.io/playwright-function:latest \
     --functions-version 4 \
     --runtime custom
   ```

## Example Responses

**Simple Test:**
```json
{
  "message": "Hello from Azure Functions!",
  "timestamp": "2026-02-02T21:21:55.666Z",
  "method": "GET",
  "url": "http://localhost:8080/api/test"
}
```

**Title Extraction:**
```json
{
  "action": "title",
  "url": "https://example.com",
  "title": "Example Domain",
  "timestamp": "2026-02-02T21:22:08.718Z"
}
```

**Content Extraction:**
```json
{
  "action": "content",
  "url": "https://httpbin.org",
  "content": "httpbin.org 0.9.2 [ Base URL: httpbin.org/ ]A simple HTTP Request & Response Service...",
  "timestamp": "2026-02-02T21:22:16.999Z"
}
```

**Screenshot Capture:**
```json
{
  "action": "screenshot",
  "url": "https://example.com",
  "screenshot": "iVBORw0KGgoAAAANSUhEUgAA...", // base64-encoded image data
  "timestamp": "2026-02-02T21:22:25.123Z"
}
```

**PDF Generation:**
```json
{
  "action": "pdf",
  "url": "https://example.com",
  "pdf": "JVBERi0xLjQKJYGBgYEB...", // base64-encoded PDF data
  "timestamp": "2026-02-02T21:22:30.456Z"
}
```

## Troubleshooting

### Docker Issues

1. **Container won't start:**
   ```bash
   # Check container logs
   docker logs playwright-function
   
   # Run interactively for debugging
   docker run -it -p 8080:80 playwright-azure-function /bin/bash
   ```

2. **Browser not found errors:**
   - The Docker image includes Playwright browsers with `--with-deps`
   - Browsers are installed in `/ms-playwright` directory
   - Container uses Node.js 20 for better compatibility

3. **Port conflicts:**
   ```bash
   # Use different port if 8080 is busy
   docker run -d -p 9090:80 --name playwright-function playwright-azure-function
   
   # Test on new port
   curl "http://localhost:9090/api/test"
   ```

### Common Docker Commands

```bash
# View running containers
docker ps

# Stop container
docker stop playwright-function

# Remove container
docker rm playwright-function

# Remove image
docker rmi playwright-azure-function

# View container logs in real-time
docker logs -f playwright-function
```

## Error Handling

Errors are returned with appropriate HTTP status codes and error messages:

```json
{
  "error": "Internal server error",
  "message": "Navigation timeout exceeded",
  "timestamp": "2026-02-02T21:22:35.789Z"
}
```

## Project Structure

```
PlaywrightAzueFunction/
├── src/
│   └── functions/
│       ├── playwrightDemo.js    # Main Playwright automation function
│       └── test.js              # Simple test function
├── package.json                 # Dependencies and scripts
├── host.json                   # Azure Functions configuration
├── local.settings.json         # Local development settings
├── Dockerfile                  # Container configuration
├── .dockerignore              # Docker build exclusions
└── README.md                  # Project documentation
```

## Technical Notes

- **Node.js Version**: 20.x (containerized)
- **Azure Functions Runtime**: 4.x
- **Playwright Version**: ^1.40.0
- **Browser**: Chromium (headless mode)
- **Function Timeout**: 5 minutes
- **Container OS**: Ubuntu (Azure Functions base image)

The function runs Playwright in headless mode for better performance and includes proper browser cleanup to prevent memory leaks. Screenshots and PDFs are returned as base64-encoded strings for easy integration with web applications.