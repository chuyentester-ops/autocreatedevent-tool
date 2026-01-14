const express = require('express');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Store running tasks
const tasks = new Map();

app.use(express.json());
app.use(express.static('public'));

// Start test endpoint
app.post('/start-test', (req, res) => {
    const { url, maxPages, headless } = req.body;

    if (!url) {
        return res.json({ success: false, error: 'URL is required' });
    }

    // Validate URL
    try {
        new URL(url);
    } catch (e) {
        return res.json({ success: false, error: 'Invalid URL format' });
    }

    // Generate task ID
    const taskId = Date.now().toString();

    // Create output file
    const outputFile = path.join(__dirname, 'output', `${taskId}.txt`);

    // Ensure output directory exists
    if (!fs.existsSync(path.join(__dirname, 'output'))) {
        fs.mkdirSync(path.join(__dirname, 'output'));
    }

    const outputStream = fs.createWriteStream(outputFile);

    // Run the automation script
    const child = spawn('node', [
        'test-site-navigation.js',
        url,
        maxPages || '10',
        headless ? 'true' : 'false'
    ]);

    // Capture output
    child.stdout.on('data', (data) => {
        outputStream.write(data);
    });

    child.stderr.on('data', (data) => {
        outputStream.write(`ERROR: ${data}`);
    });

    child.on('close', (code) => {
        outputStream.end();
        const task = tasks.get(taskId);
        if (task) {
            task.status = code === 0 ? 'completed' : 'failed';
            task.exitCode = code;
        }
    });

    // Store task info
    tasks.set(taskId, {
        process: child,
        outputFile: outputFile,
        status: 'running',
        startTime: new Date(),
        url: url
    });

    res.json({ success: true, taskId: taskId });
});

// Get task status endpoint
app.get('/task-status/:taskId', (req, res) => {
    const taskId = req.params.taskId;
    const task = tasks.get(taskId);

    if (!task) {
        return res.json({ success: false, error: 'Task not found' });
    }

    // Read output file
    let output = '';
    try {
        if (fs.existsSync(task.outputFile)) {
            output = fs.readFileSync(task.outputFile, 'utf8');
        }
    } catch (e) {
        output = 'Error reading output';
    }

    res.json({
        success: true,
        status: task.status,
        output: output,
        exitCode: task.exitCode
    });
});

// List all tasks endpoint
app.get('/tasks', (req, res) => {
    const taskList = Array.from(tasks.entries()).map(([id, task]) => ({
        id: id,
        status: task.status,
        url: task.url,
        startTime: task.startTime
    }));

    res.json({ success: true, tasks: taskList });
});

app.listen(PORT, () => {
    console.log(`\n🚀 Form Testing Automation Server Started!`);
    console.log(`\n📱 Open in your browser: http://localhost:${PORT}`);
    console.log(`\n🛑 Press Ctrl+C to stop the server\n`);
});
