const chokidar = require("chokidar");
const { spawn } = require("child_process");
const path = require("path");

let running = false;
let queued = false;

function runGenerator() {
    if (running) {
        queued = true;
        return;
    }
    running = true;
    process.stdout.write("\x1b[2J\x1b[0f");

    const child = spawn(
        "node",
        [path.join(__dirname, "generate-rojo.js")],
        { stdio: "inherit" }
    );

    child.on("exit", () => {
        running = false;

        if (queued) {
            queued = false;
           
            runGenerator();
        }
    });
}

const watcher = chokidar.watch("src/systems", {
    ignoreInitial: true,
});

let timeout;

watcher.on("all", () => {
    clearTimeout(timeout);

    timeout = setTimeout(() => {
        runGenerator();
    }, 100);
});

console.log("Watching src/systems...");